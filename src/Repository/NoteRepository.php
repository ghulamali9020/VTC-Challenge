<?php

namespace App\Repository;

use App\Entity\Note;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @method Note|null find($id, $lockMode = null, $lockVersion = null)
 * @method Note|null findOneBy(array $criteria, array $orderBy = null)
 * @method Note[]    findAll()
 * @method Note[]    findBy(array $criteria, array $orderBy = null, $limit = null, $offset = null)
 */
class NoteRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Note::class);
    }

    /**
     * Search notes by user with optional filters
     *
     * @param int $userId
     * @param string|null $searchText
     * @param string|null $status
     * @param string|null $category
     * @return Note[]
     */
    public function searchByUser(int $userId, ?string $searchText = null, ?string $status = null, ?string $category = null): array
    {
        $qb = $this->createQueryBuilder('n')
            ->where('n.user = :userId')
            ->setParameter('userId', $userId)
            ->orderBy('n.createdAt', 'DESC');

        if ($searchText) {
            $qb->andWhere('(n.title LIKE :search OR n.content LIKE :search)')
                ->setParameter('search', '%' . $searchText . '%');
        }

        if ($status) {
            $qb->andWhere('n.status = :status')
                ->setParameter('status', $status);
        }

        if ($category) {
            $qb->andWhere('n.category = :category')
                ->setParameter('category', $category);
        }

        return $qb->getQuery()->getResult();
    }

    /**
     * Get all unique categories for a user
     *
     * @param int $userId
     * @return string[]
     */
    public function getCategoriesByUser(int $userId): array
    {
        $result = $this->createQueryBuilder('n')
            ->select('DISTINCT n.category')
            ->where('n.user = :userId')
            ->setParameter('userId', $userId)
            ->orderBy('n.category', 'ASC')
            ->getQuery()
            ->getResult();

        return array_column($result, 'category');
    }
}


