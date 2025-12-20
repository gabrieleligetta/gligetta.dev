import { Controller, Get, Query, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import * as path from 'path';
import { AppService } from './app.service';
import { I18n, I18nContext } from 'nestjs-i18n';
import * as puppeteer from 'puppeteer';

@Controller()
export class AppController {
  constructor(private appService: AppService) {}

  @Get()
  public async getIndex(
    @Req() req: Request,
    @Res() res: Response,
    @I18n() i18n: I18nContext,
    @Query() query: { lang: string },
  ) {
    const supportedLanguages = ['it', 'en'];
    let currentLanguage: string;
    if (!!query && !!query?.lang && supportedLanguages.includes(query.lang)) {
      currentLanguage = query.lang;
    } else {
      const acceptLanguageHeader = req.headers['accept-language'];
      const preferredLanguages = acceptLanguageHeader
        ? acceptLanguageHeader.split(',').map((lang: string) => lang.trim())
        : [];
      if (preferredLanguages.some((e) => e.includes('it'))) {
        currentLanguage = 'it';
      } else {
        currentLanguage = 'en';
      }
    }
    this.appService.currentLanguage = currentLanguage;
    const htmlContent = this.appService.dynamicHTMLCompile(i18n);
    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Content-Language', currentLanguage);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader(
      'Access-Control-Allow-Methods',
      'GET, POST, OPTIONS, PUT, PATCH, DELETE',
    );
    res.setHeader(
      'Access-Control-Allow-Headers',
      'X-Requested-With,content-type',
    );
    res.send(htmlContent);
  }

  @Get('print-view')
  public async getPrintView(
    @Req() req: Request,
    @Res() res: Response,
    @I18n() i18n: I18nContext,
    @Query() query: { lang: string },
  ) {
    const lang = query.lang || 'it';
    this.appService.currentLanguage = lang;

    // Chiama il NUOVO metodo dedicato
    const htmlContent = this.appService.generatePrintLayout(i18n);

    res.setHeader('Content-Type', 'text/html');
    res.send(htmlContent);
  }

  // Aggiungi questo nuovo metodo nel Controller
  @Get('internal/generate-pdf')
  public async triggerPdfGeneration(@Res() res: Response, @Req() req: Request) {
    // Sicurezza basilare: accetta solo richieste da localhost (la VM stessa)
    const clientIp = req.socket.remoteAddress;
    if (!clientIp.includes('127.0.0.1') && !clientIp.includes('::1')) {
       // Scommenta se vuoi proteggerlo, per ora lasciamo aperto per test
       // return res.status(403).send('Forbidden');
    }

    console.log('🔄 Pipeline Trigger: Rigenerazione PDF avviata...');
    
    try {
        // Chiamiamo il service e ASPETTIAMO che finisca
        await this.appService.generateStaticPDFs();
        console.log('✅ Pipeline Trigger: PDF rigenerati con successo.');
        return res.status(200).send('PDF Generated Successfully');
    } catch (error) {
        console.error('❌ Pipeline Trigger Error:', error);
        return res.status(500).send('Error generating PDF: ' + error.message);
    }
  }

  @Get('download-pdf')
  public async downloadPDF(
    @Req() req: Request,
    @Res() res: Response,
    @Query() query: { lang: string },
  ) {
    const lang = query.lang || 'it';
    const protocol = req.protocol;
    const host = req.get('host');

    // --- PUNTA ALLA NUOVA ROTTA DEDICATA ---
    const url = `${protocol}://${host}/print-view?lang=${lang}`;

    console.log(`Generating PDF from dedicated view: ${url}`);

    let browser;
    try {
      browser = await puppeteer.launch({
        headless: true,
        executablePath: '/usr/bin/google-chrome-stable',
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-gpu',
          '--no-first-run',
          '--no-zygote',
        ],
      });

      const page = await browser.newPage();

      // Imposta viewport A4 (o proporzionale)
      await page.setViewport({
        width: 794,
        height: 1123,
        deviceScaleFactor: 2,
      }); // 794x1123 è A4 a 96dpi

      // Carica la pagina statica (sarà velocissimo)
      await page.goto(url, { waitUntil: 'networkidle0' });

      // Genera PDF
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        scale: 0.8, // <--- OTTIMIZZATO: Né troppo piccolo, né troppo grande
        margin: { top: '0', bottom: '0', left: '0', right: '0' }, // Margini gestiti dal CSS interno
      });

      await browser.close();

      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename=CV_Ligetta_${lang}.pdf`,
        'Content-Length': pdfBuffer.length,
      });

      res.end(pdfBuffer);
    } catch (error) {
      console.error('PDF Generation Failed:', error);
      if (browser) await browser.close();
      res.status(500).send('Errore: ' + error.message);
    }
  }

  @Get('image')
  public async image(@Res() res: Response) {
    res.sendFile(path.join(__dirname, '..', 'public', 'images', 'me.jpeg'));
  }

  @Get('marta')
  public async marta(@Res() res: Response) {
    res.sendFile(path.join(__dirname, '..', 'public', 'images', 'marta.jpeg'));
  }

  @Get('css')
  public async css(@Res() res: Response) {
    res.sendFile(path.join(__dirname, '..', 'public', 'css', 'style.css'));
  }

  @Get('bootstrapCSS')
  public async bootstrapCSS(@Res() res: Response) {
    res.sendFile(
      path.join(__dirname, '..', 'public', 'css', 'bootstrap', 'bootstrap.css'),
    );
  }

  @Get('bootstrapJS')
  public async bootstrapJS(@Res() res: Response) {
    res.sendFile(
      path.join(__dirname, '..', 'public', 'js', 'bootstrap', 'bootstrap.js'),
    );
  }

  @Get('customJS')
  public async customJS(@Res() res: Response) {
    res.sendFile(path.join(__dirname, '..', 'public', 'js', 'custom.js'));
  }

  @Get('jQuery')
  public async jQuery(@Res() res: Response) {
    res.sendFile(
      path.join(
        __dirname,
        '..',
        'public',
        'js',
        'jquery',
        'jquery-3.7.1.min.js',
      ),
    );
  }
}
