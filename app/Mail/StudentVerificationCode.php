<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class StudentVerificationCode extends Mailable
{
    public function __construct(public readonly string $code) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'MinSU CCS email verification');
    }

    public function content(): Content
    {
        return new Content(view: 'mail.student-verification', text: 'mail.student-verification-text');
    }
}
