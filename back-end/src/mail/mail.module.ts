import { Global, Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { MailService } from './mail.service';
@Global()
@Module({
  imports: [
    MailerModule.forRoot({
      transport: {
        host: process.env.SMTP_HOST ,
        port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 465,
        secure: false,
        auth: {
          user: process.env.SMTP_USER ,
          pass: process.env.SMTP_PASSWORD ,
        },
        tls: { rejectUnauthorized: false }
      },
      defaults: {
        from: `"FARMBOT" <${process.env.SMTP_USER}>`,
      },
    }),
  ],
  controllers: [], // ✅ Added here
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
