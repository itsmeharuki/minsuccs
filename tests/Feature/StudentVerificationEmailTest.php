<?php

namespace Tests\Feature;

use App\Mail\StudentVerificationCode;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class StudentVerificationEmailTest extends TestCase
{
    public function test_email_contains_readable_html_plain_text_and_an_embedded_png_logo(): void
    {
        config(['registration.otp_minutes' => 7, 'mail.from.address' => 'ccs@example.test']);
        $sent = Mail::mailer('array')->to('synthetic@example.test')->send(new StudentVerificationCode('012345'));
        $email = $sent->getOriginalMessage();
        $html = $email->getHtmlBody();
        $text = $email->getTextBody();

        $this->assertSame('MinSU CCS email verification', $email->getSubject());
        $this->assertStringContainsString('MinSU CCS', $html);
        $this->assertStringContainsString('012345', $html);
        $this->assertStringContainsString('7 minutes', $html);
        $this->assertStringContainsString('administrator must approve', $html);
        $this->assertStringContainsString('Your verification code is: 012345', $text);
        $this->assertStringContainsString('7 minutes', $text);
        $this->assertStringNotContainsString('<table', $text);
        $this->assertMatchesRegularExpression('/<img[^>]+src="cid:[^"]+"/', $html);
        $this->assertDoesNotMatchRegularExpression('/<img[^>]+src="(?:https?:|data:)/', $html);

        $attachments = $email->getAttachments();
        $this->assertCount(1, $attachments);
        $this->assertSame('inline', $attachments[0]->getDisposition());
        $this->assertSame('image', $attachments[0]->getMediaType());
        $this->assertSame('png', $attachments[0]->getMediaSubtype());
        $png = file_get_contents(resource_path('images/ccs-email-logo.png'));
        $this->assertSame($png, $attachments[0]->getBody());
        $this->assertLessThan(70000, strlen($png));
        $image = imagecreatefromstring($png);
        $corner = imagecolorsforindex($image, imagecolorat($image, 0, 0));
        $this->assertSame(['red' => 255, 'green' => 255, 'blue' => 255, 'alpha' => 0], $corner);
        imagedestroy($image);
    }

    public function test_rendered_email_retains_its_identity_and_code_when_images_are_removed(): void
    {
        $html = (new StudentVerificationCode('003210'))->render();
        $withoutImages = preg_replace('/<img\b[^>]*>/i', '', $html);
        $readable = strip_tags($withoutImages);
        $this->assertStringContainsString('MinSU CCS', $readable);
        $this->assertStringContainsString('College of Computer Studies', $readable);
        $this->assertStringContainsString('003210', $readable);
        $this->assertStringContainsString('administrator must approve', $readable);
    }
}
