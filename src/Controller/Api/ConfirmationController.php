<?php

namespace App\Controller\Api;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class ConfirmationController extends AbstractController
{
    private EntityManagerInterface $entityManager;

    public function __construct(EntityManagerInterface $entityManager)
    {
        $this->entityManager = $entityManager;
    }

    /**
     * @Route("/api/confirm/{token}", name="api_confirm", methods={"GET"})
     */
    public function confirm(string $token): JsonResponse
    {
        $user = $this->entityManager->getRepository(User::class)
            ->findOneBy(['confirmationToken' => $token]);

        if (!$user) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Invalid confirmation token'
            ], Response::HTTP_NOT_FOUND);
        }

        if ($user->getIsVerified()) {
            return new JsonResponse([
                'success' => true,
                'message' => 'Account is already verified'
            ], Response::HTTP_OK);
        }

        // Verify the user
        $user->setIsVerified(true);
        $user->setConfirmationToken(null);

        $this->entityManager->flush();

        return new JsonResponse([
            'success' => true,
            'message' => 'Account confirmed successfully. You can now login.'
        ], Response::HTTP_OK);
    }
}

