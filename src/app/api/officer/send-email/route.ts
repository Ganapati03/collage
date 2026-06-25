import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import connectDB from '@/lib/db';
import SystemConfig from '@/models/SystemConfig';
import nodemailer from 'nodemailer';
import path from 'path';
import fs from 'fs';

export async function POST(req: Request) {
  try {
    const session = await verifyAuth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { to, subject, html } = await req.json();

    if (!to || !subject || !html) {
      return NextResponse.json({ error: 'Missing required fields: to, subject, html' }, { status: 400 });
    }

    await connectDB();

    // Fetch SMTP Configuration
    const config = await SystemConfig.findOne({});
    if (!config || !config.smtpEmail || !config.smtpPassword) {
      return NextResponse.json(
        { error: 'SMTP Configuration is missing. Please configure it in the Email System tab first.' },
        { status: 400 }
      );
    }

    // Configure Nodemailer Transporter
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: config.smtpEmail,
        pass: config.smtpPassword,
      },
    });

    // Master Email Template Wrapper
    const masterHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #f8fafc;
            margin: 0;
            padding: 0;
            -webkit-font-smoothing: antialiased;
          }
          .email-wrapper {
            max-width: 650px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
            border: 1px solid #e2e8f0;
          }
          .header {
            background-color: #ffffff;
            padding: 30px;
            text-align: center;
            border-bottom: 3px solid #e11d48; /* Rose 600 */
          }
          .header img {
            max-height: 70px;
          }
          .content {
            padding: 40px 40px;
            color: #334155;
            font-size: 16px;
            line-height: 1.6;
          }
          .content h1, .content h2, .content h3 {
            color: #0f172a;
            margin-top: 0;
          }
          .content a {
            color: #e11d48;
            text-decoration: none;
            font-weight: 500;
          }
          .footer {
            background-color: #f8fafc;
            padding: 30px;
            text-align: center;
            border-top: 1px solid #e2e8f0;
          }
          .accreditations {
            display: flex;
            justify-content: center;
            align-items: center;
            flex-wrap: wrap;
            gap: 15px;
            margin-bottom: 20px;
          }
          .accreditations img {
            height: 40px;
            object-fit: contain;
            mix-blend-mode: multiply;
          }
          .footer-text {
            color: #64748b;
            font-size: 13px;
            line-height: 1.5;
            margin: 0;
          }
          .divider {
            height: 1px;
            background-color: #e2e8f0;
            margin: 20px 0;
          }
        </style>
      </head>
      <body>
        <div class="email-wrapper">
          
          <!-- Header with Logo -->
          <div class="header">
            <img src="cid:atria_logo" alt="Atria Institute of Technology" />
          </div>

          <!-- Dynamic Body Content -->
          <div class="content">
            ${html}
          </div>

          <!-- Footer with Accreditations -->
          <div class="footer">
            <div class="accreditations">
              <img src="cid:25_years" alt="25 Years" />
              <img src="cid:vtu" alt="VTU" />
              <img src="cid:aicte" alt="AICTE" />
              <img src="cid:naac" alt="NAAC" />
              <img src="cid:nba" alt="NBA" />
            </div>
            
            <div class="divider"></div>
            
            <p class="footer-text">
              <strong>Atria Placement & Career Services</strong><br/>
              Atria Institute of Technology, ASKB Campus,<br/>
              1st Main Rd, Ags Colony, Anandnagar, Hebbal, Bengaluru, Karnataka 560024<br/>
              <br/>
              © ${new Date().getFullYear()} Atria Institute of Technology. All rights reserved.
            </p>
          </div>

        </div>
      </body>
      </html>
    `;

    // Setup absolute paths to the public folder
    const publicDir = path.join(process.cwd(), 'public');

    // Send the email with inline attachments
    await transporter.sendMail({
      from: `"Atria Placement Cell" <${config.smtpEmail}>`,
      to,
      subject,
      html: masterHtml,
      attachments: [
        {
          filename: 'Atria-logo.png',
          path: path.join(publicDir, 'Atria-logo.f721d879.png'),
          cid: 'atria_logo'
        },
        {
          filename: '25-years.png',
          path: path.join(publicDir, '25-years.7b1e3f73.png'),
          cid: '25_years'
        },
        {
          filename: 'vtu.jpg',
          path: path.join(publicDir, 'vtu.jpg'),
          cid: 'vtu'
        },
        {
          filename: 'aicte.jpg',
          path: path.join(publicDir, 'aicte.jpg'),
          cid: 'aicte'
        },
        {
          filename: 'naac.png',
          path: path.join(publicDir, 'naac.7d1adb90.png'),
          cid: 'naac'
        },
        {
          filename: 'nba.jpg',
          path: path.join(publicDir, 'nba.jpg'),
          cid: 'nba'
        }
      ]
    });

    return NextResponse.json({ success: true, message: 'Email sent successfully!' }, { status: 200 });
  } catch (error: any) {
    console.error('Send email error:', error);
    return NextResponse.json({ error: error.message || 'Failed to send email. Check SMTP settings.' }, { status: 500 });
  }
}
