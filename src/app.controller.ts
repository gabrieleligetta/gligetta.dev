import { Controller, Get, Query, Req, Res } from '@nestjs/common';
import { Response } from 'express';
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
    // Read the contents of the index.html file
    const htmlContent = this.appService.dynamicHTMLCompile(i18n);
    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Content-Language', currentLanguage);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader(
      'Access-Control-Allow-Methods',
      'GET, POST, OPTIONS, PUT, PATCH, DELETE',
    ); // If needed
    res.setHeader(
      'Access-Control-Allow-Headers',
      'X-Requested-With,content-type',
    ); // If needed
    res.send(htmlContent);
  }

  @Get('download-pdf')
  public async downloadPDF(@Res() res: Response, @Query() query: { lang: string }) {
    
    // 1. Lancia il browser headless
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'], // Necessario per girare su Docker/Linux VM
    });
    const page = await browser.newPage();

    // 2. Imposta il viewport su DESKTOP (Cruciale per avere le due colonne affiancate)
    await page.setViewport({ width: 1920, height: 1080 });

    // 3. Naviga alla tua stessa pagina (assumendo che l'app giri su localhost:3000)
    // Passiamo la lingua corrente per generare il CV nella lingua giusta
    const lang = query.lang || 'it';
    const port = process.env.PORT || 3000;
    const url = `http://localhost:${port}?lang=${lang}`;
    
    console.log(`Generating PDF from: ${url}`);
    
    // Aspetta che la rete sia "inattiva" (tutto caricato: font, immagini, css)
    await page.goto(url, { waitUntil: 'networkidle0' });

    // 4. (Opzionale) Iniettiamo CSS extra per nascondere i bottoni o forzare stili solo per il PDF
    await page.addStyleTag({
      content: `
        .no-print { display: none !important; }
        body { background-color: #fff !important; -webkit-print-color-adjust: exact; }
        /* Forza la sidebar grigia se vuoi mantenerla */
        .bg-grayish { background-color: #f0f4f8 !important; }
        /* Rimuovi il cursore lampeggiante nel PDF */
        .cursor-blink { display: none !important; }
      `
    });

    // 5. Genera il PDF
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true, // Fondamentale per vedere i colori di sfondo
      margin: { top: '10mm', bottom: '10mm', left: '0mm', right: '0mm' }
    });

    await browser.close();

    // 6. Invia il file al client
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename=CV_Ligetta_${lang}.pdf`,
      'Content-Length': pdfBuffer.length,
    });

    res.end(pdfBuffer);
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
