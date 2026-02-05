<?php

namespace App\Controller\Api;

use App\Entity\Note;
use App\Repository\NoteRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

class NoteController extends AbstractController
{
    private EntityManagerInterface $entityManager;
    private NoteRepository $noteRepository;
    private ValidatorInterface $validator;

    public function __construct(
        EntityManagerInterface $entityManager,
        NoteRepository $noteRepository,
        ValidatorInterface $validator
    ) {
        $this->entityManager = $entityManager;
        $this->noteRepository = $noteRepository;
        $this->validator = $validator;
    }

    /**
     * @Route("/api/notes", name="api_notes_list", methods={"GET"})
     */
    public function list(Request $request): JsonResponse
    {
        $user = $this->getUser();
        if (!$user) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Authentication required'
            ], Response::HTTP_UNAUTHORIZED);
        }

        $searchText = $request->query->get('search');
        $status = $request->query->get('status');
        $category = $request->query->get('category');

        $notes = $this->noteRepository->searchByUser(
            $user->getId(),
            $searchText,
            $status,
            $category
        );

        $notesData = array_map(function (Note $note) {
            return [
                'id' => $note->getId(),
                'title' => $note->getTitle(),
                'content' => $note->getContent(),
                'category' => $note->getCategory(),
                'status' => $note->getStatus(),
                'createdAt' => $note->getCreatedAt()->format('Y-m-d H:i:s'),
                'updatedAt' => $note->getUpdatedAt() ? $note->getUpdatedAt()->format('Y-m-d H:i:s') : null,
            ];
        }, $notes);

        return new JsonResponse([
            'success' => true,
            'notes' => $notesData
        ]);
    }

    /**
     * @Route("/api/notes/categories", name="api_notes_categories", methods={"GET"})
     */
    public function getCategories(): JsonResponse
    {
        $user = $this->getUser();
        if (!$user) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Authentication required'
            ], Response::HTTP_UNAUTHORIZED);
        }

        $categories = $this->noteRepository->getCategoriesByUser($user->getId());

        return new JsonResponse([
            'success' => true,
            'categories' => $categories
        ]);
    }

    /**
     * @Route("/api/notes", name="api_notes_create", methods={"POST"})
     */
    public function create(Request $request): JsonResponse
    {
        $user = $this->getUser();
        if (!$user) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Authentication required'
            ], Response::HTTP_UNAUTHORIZED);
        }

        if (!$user->getIsVerified()) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Please verify your email before creating notes'
            ], Response::HTTP_FORBIDDEN);
        }

        $data = json_decode($request->getContent(), true);

        if (!isset($data['title']) || !isset($data['content']) || !isset($data['category'])) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Title, content, and category are required'
            ], Response::HTTP_BAD_REQUEST);
        }

        $note = new Note();
        $note->setTitle($data['title']);
        $note->setContent($data['content']);
        $note->setCategory($data['category']);
        $note->setStatus($data['status'] ?? Note::STATUS_NEW);
        $note->setUser($user);

        // Validate entity
        $errors = $this->validator->validate($note);
        if (count($errors) > 0) {
            $errorMessages = [];
            foreach ($errors as $error) {
                $errorMessages[] = $error->getMessage();
            }
            return new JsonResponse([
                'success' => false,
                'message' => implode(', ', $errorMessages)
            ], Response::HTTP_BAD_REQUEST);
        }

        $this->entityManager->persist($note);
        $this->entityManager->flush();

        return new JsonResponse([
            'success' => true,
            'message' => 'Note created successfully',
            'note' => [
                'id' => $note->getId(),
                'title' => $note->getTitle(),
                'content' => $note->getContent(),
                'category' => $note->getCategory(),
                'status' => $note->getStatus(),
                'createdAt' => $note->getCreatedAt()->format('Y-m-d H:i:s'),
            ]
        ], Response::HTTP_CREATED);
    }

    /**
     * @Route("/api/notes/{id}", name="api_notes_get", methods={"GET"})
     */
    public function show(int $id): JsonResponse
    {
        $user = $this->getUser();
        if (!$user) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Authentication required'
            ], Response::HTTP_UNAUTHORIZED);
        }

        $note = $this->noteRepository->find($id);

        if (!$note) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Note not found'
            ], Response::HTTP_NOT_FOUND);
        }

        // Check ownership
        if ($note->getUser()->getId() !== $user->getId()) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Access denied'
            ], Response::HTTP_FORBIDDEN);
        }

        return new JsonResponse([
            'success' => true,
            'note' => [
                'id' => $note->getId(),
                'title' => $note->getTitle(),
                'content' => $note->getContent(),
                'category' => $note->getCategory(),
                'status' => $note->getStatus(),
                'createdAt' => $note->getCreatedAt()->format('Y-m-d H:i:s'),
                'updatedAt' => $note->getUpdatedAt() ? $note->getUpdatedAt()->format('Y-m-d H:i:s') : null,
            ]
        ]);
    }

    /**
     * @Route("/api/notes/{id}", name="api_notes_update", methods={"PUT", "PATCH"})
     */
    public function update(int $id, Request $request): JsonResponse
    {
        $user = $this->getUser();
        if (!$user) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Authentication required'
            ], Response::HTTP_UNAUTHORIZED);
        }

        $note = $this->noteRepository->find($id);

        if (!$note) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Note not found'
            ], Response::HTTP_NOT_FOUND);
        }

        // Check ownership
        if ($note->getUser()->getId() !== $user->getId()) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Access denied'
            ], Response::HTTP_FORBIDDEN);
        }

        $data = json_decode($request->getContent(), true);

        if (isset($data['title'])) {
            $note->setTitle($data['title']);
        }
        if (isset($data['content'])) {
            $note->setContent($data['content']);
        }
        if (isset($data['category'])) {
            $note->setCategory($data['category']);
        }
        if (isset($data['status'])) {
            $note->setStatus($data['status']);
        }

        $note->setUpdatedAt(new \DateTimeImmutable());

        // Validate entity
        $errors = $this->validator->validate($note);
        if (count($errors) > 0) {
            $errorMessages = [];
            foreach ($errors as $error) {
                $errorMessages[] = $error->getMessage();
            }
            return new JsonResponse([
                'success' => false,
                'message' => implode(', ', $errorMessages)
            ], Response::HTTP_BAD_REQUEST);
        }

        $this->entityManager->flush();

        return new JsonResponse([
            'success' => true,
            'message' => 'Note updated successfully',
            'note' => [
                'id' => $note->getId(),
                'title' => $note->getTitle(),
                'content' => $note->getContent(),
                'category' => $note->getCategory(),
                'status' => $note->getStatus(),
                'createdAt' => $note->getCreatedAt()->format('Y-m-d H:i:s'),
                'updatedAt' => $note->getUpdatedAt()->format('Y-m-d H:i:s'),
            ]
        ]);
    }

    /**
     * @Route("/api/notes/{id}", name="api_notes_delete", methods={"DELETE"})
     */
    public function delete(int $id): JsonResponse
    {
        $user = $this->getUser();
        if (!$user) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Authentication required'
            ], Response::HTTP_UNAUTHORIZED);
        }

        $note = $this->noteRepository->find($id);

        if (!$note) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Note not found'
            ], Response::HTTP_NOT_FOUND);
        }

        // Check ownership
        if ($note->getUser()->getId() !== $user->getId()) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Access denied'
            ], Response::HTTP_FORBIDDEN);
        }

        $this->entityManager->remove($note);
        $this->entityManager->flush();

        return new JsonResponse([
            'success' => true,
            'message' => 'Note deleted successfully'
        ]);
    }
}

