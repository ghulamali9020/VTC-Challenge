<?php

namespace App\Service;

use Symfony\Component\Filesystem\Filesystem;

class EmailConfirmationService
{
    private string $emailDirectory;
    private Filesystem $filesystem;

    public function __construct(string $projectDir)
    {
        $this->emailDirectory = $projectDir . '/var/emails';
        $this->filesystem = new Filesystem();
        
        // Create directory if it doesn't exist
        if (!$this->filesystem->exists($this->emailDirectory)) {
            $this->filesystem->mkdir($this->emailDirectory);
        }
    }

    public function saveConfirmationEmail(string $to, string $confirmationLink): void
    {
        $filename = $this->emailDirectory . '/' . date('Y-m-d_H-i-s') . '_' . uniqid() . '.txt';
        
        $content = "To: $to\n";
        $content .= "Subject: Account Confirmation\n";
        $content .= "Date: " . date('r') . "\n";
        $content .= "\n";
        $content .= "Please confirm your account by clicking the following link:\n";
        $content .= "$confirmationLink\n";
        
        $this->filesystem->dumpFile($filename, $content);
    }
}


