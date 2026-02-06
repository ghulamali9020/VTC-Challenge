<?php

namespace App\Controller\Api;

use App\Entity\User;
use App\Service\EmailConfirmationService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

class RegistrationController extends AbstractController
{
    private EntityManagerInterface $entityManager;
    private UserPasswordHasherInterface $passwordHasher;
    private EmailConfirmationService $emailService;
    private ValidatorInterface $validator;

    public function __construct(
        EntityManagerInterface $entityManager,
        UserPasswordHasherInterface $passwordHasher,
        EmailConfirmationService $emailService,
        ValidatorInterface $validator
    ) {
        $this->entityManager = $entityManager;
        $this->passwordHasher = $passwordHasher;
        $this->emailService = $emailService;
        $this->validator = $validator;
    }

    /**
     * @Route("/api/register", name="api_register", methods={"POST"})
     */
    public function register(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);

        if (!isset($data['email']) || !isset($data['password'])) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Email and password are required'
            ], Response::HTTP_BAD_REQUEST);
        }

        $email = trim($data['email']);
        $password = $data['password'];

        // Check if user already exists
        $existingUser = $this->entityManager->getRepository(User::class)
            ->findOneBy(['email' => $email]);

        if ($existingUser) {
            return new JsonResponse([
                'success' => false,
                'message' => 'User with this email already exists'
            ], Response::HTTP_CONFLICT);
        }

        // Validate email format
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Invalid email format'
            ], Response::HTTP_BAD_REQUEST);
        }

        // Validate password length
        if (strlen($password) < 6) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Password must be at least 6 characters long'
            ], Response::HTTP_BAD_REQUEST);
        }

        // Create new user
        $user = new User();
        $user->setEmail($email);
        $user->setPassword($this->passwordHasher->hashPassword($user, $password));
        
        // Generate confirmation token
        $token = bin2hex(random_bytes(32));
        $user->setConfirmationToken($token);
        $user->setIsVerified(false);

        // Validate entity
        $errors = $this->validator->validate($user);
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

        $this->entityManager->persist($user);
        $this->entityManager->flush();

        // Generate confirmation link
        $confirmationLink = $request->getSchemeAndHttpHost() . '/api/confirm/' . $token;
        
        // Save email to file
        $this->emailService->saveConfirmationEmail($email, $confirmationLink);

        return new JsonResponse([
            'success' => true,
            'message' => 'Registration successful. Please check your email for confirmation link.',
            'confirmationLink' => $confirmationLink // For development/testing
        ], Response::HTTP_CREATED);
    }
}


