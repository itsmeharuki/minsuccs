<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <meta name="supported-color-schemes" content="light">
    <title>Verify your MinSU CCS email</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f6f1;color:#183c2c;font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">Verify your email to continue your MinSU CCS registration. Your code expires in {{ config('registration.otp_minutes') }} minutes.</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f4f6f1" style="width:100%;background-color:#f4f6f1;">
        <tr>
            <td align="center" style="padding:28px 12px;">
                <!--[if mso]><table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="width:100%;max-width:560px;background-color:#ffffff;border:1px solid #dde5da;border-radius:16px;">
                    <tr><td style="padding:0;">
                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
                            <td width="55%" height="5" bgcolor="#175c38" style="height:5px;font-size:0;line-height:0;">&nbsp;</td>
                            <td width="30%" height="5" bgcolor="#f4c83e" style="height:5px;font-size:0;line-height:0;">&nbsp;</td>
                            <td width="15%" height="5" bgcolor="#e89630" style="height:5px;font-size:0;line-height:0;">&nbsp;</td>
                        </tr></table>
                    </td></tr>
                    <tr><td style="padding:28px 24px 22px;">
                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
                            <td width="88" valign="middle" style="width:88px;padding-right:16px;">
                                <table role="presentation" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="background-color:#ffffff;border:1px solid #e7e5d4;border-radius:12px;"><tr>
                                    <td style="padding:5px;"><img src="{{ $message->embed(resource_path('images/ccs-email-logo.png')) }}" width="72" height="72" alt="MinSU CCS logo" border="0" style="display:block;width:72px;height:72px;background-color:#ffffff;color:#175c38;font-size:12px;"></td>
                                </tr></table>
                            </td>
                            <td valign="middle">
                                <p style="margin:0 0 5px;color:#54705d;font-size:11px;font-weight:bold;line-height:16px;letter-spacing:1px;">MINDORO STATE UNIVERSITY</p>
                                <p style="margin:0;color:#175c38;font-size:21px;font-weight:bold;line-height:27px;">MinSU CCS</p>
                                <p style="margin:4px 0 0;color:#56665b;font-size:12px;line-height:18px;">College of Computer Studies</p>
                            </td>
                        </tr></table>
                    </td></tr>
                    <tr><td style="padding:0 24px 28px;">
                        <p style="margin:0 0 12px;color:#6b743e;font-size:11px;font-weight:bold;line-height:18px;letter-spacing:1.5px;">STUDENT PORTAL · EMAIL VERIFICATION</p>
                        <h1 style="margin:0 0 14px;color:#183c2c;font-size:28px;font-weight:bold;line-height:35px;">One step closer to CCS.</h1>
                        <p style="margin:0 0 24px;color:#526258;font-size:15px;line-height:24px;">Use the code below to verify your email address and continue your student registration.</p>
                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#fff9e4" style="width:100%;background-color:#fff9e4;border:1px solid #edcf68;border-radius:12px;"><tr>
                            <td align="center" style="padding:20px 8px;">
                                <p style="margin:0 0 10px;color:#66713d;font-size:11px;font-weight:bold;line-height:16px;letter-spacing:1.5px;">YOUR VERIFICATION CODE</p>
                                <p data-otp-code style="margin:0;color:#153e2b;font-family:Consolas,'Courier New',monospace;font-size:36px;font-weight:bold;line-height:46px;letter-spacing:7px;">{{ $code }}</p>
                                <p style="margin:10px 0 0;color:#5b6448;font-size:13px;line-height:20px;">Valid for <strong>{{ config('registration.otp_minutes') }} minutes</strong></p>
                            </td>
                        </tr></table>
                        <p style="margin:18px 0 0;color:#526258;font-size:14px;line-height:23px;">Enter this code in the browser where you started registration. Keep it private; never share your verification code.</p>
                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;border-top:1px solid #e4e9df;"><tr><td style="padding-top:20px;">
                            <p style="margin:0 0 7px;color:#214c34;font-size:14px;font-weight:bold;line-height:22px;">What happens next?</p>
                            <p style="margin:0;color:#526258;font-size:13px;line-height:22px;">After email verification, a college administrator must approve your registration before you can sign in.</p>
                        </td></tr></table>
                    </td></tr>
                    <tr><td bgcolor="#f7f9f4" style="padding:20px 24px;background-color:#f7f9f4;border-top:1px solid #e4e9df;">
                        <p style="margin:0 0 8px;color:#637064;font-size:12px;line-height:20px;">Didn't request this code? You can safely ignore this email.</p>
                        <a href="{{ config('app.url') }}" style="color:#175c38;font-size:12px;font-weight:bold;line-height:20px;text-decoration:underline;">Visit the college website</a>
                    </td></tr>
                </table>
                <!--[if mso]></td></tr></table><![endif]-->
                <p style="margin:18px 0 0;color:#6d786e;font-size:11px;line-height:18px;">MinSU · College of Computer Studies</p>
            </td>
        </tr>
    </table>
</body>
</html>
