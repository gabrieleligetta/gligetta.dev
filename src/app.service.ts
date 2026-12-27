import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import { I18nContext } from 'nestjs-i18n';
import puppeteer, { type LaunchOptions } from 'puppeteer-core';
import * as path from 'path';

@Injectable()
export class AppService {
  currentLanguage = 'it';

  // Usa il Chrome di sistema; PUPPETEER_EXECUTABLE_PATH lo sostituisce.
  private resolvePuppeteerLaunchOptions(): LaunchOptions {
    const executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;

    return {
      headless: true,
      ...(executablePath ? { executablePath } : { channel: 'chrome' }),
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--no-first-run',
        '--no-zygote',
      ],
    };
  }

  private async writePdfCopies(fileName: string, pdfBuffer: Uint8Array) {
    const outputPaths = [
      path.join(process.cwd(), 'public', fileName),
      path.join(process.cwd(), 'public', 'pdfs', fileName),
    ];

    for (const outputPath of outputPaths) {
      await fs.promises.mkdir(path.dirname(outputPath), { recursive: true });
      await fs.promises.writeFile(outputPath, pdfBuffer);
      console.log(`Saved: ${outputPath}`);
    }
  }

  async generateStaticPDFs(baseUrl?: string) {
    console.log('Starting PDF generation...');
    const browser = await puppeteer.launch(
      this.resolvePuppeteerLaunchOptions(),
    );

    try {
      const page = await browser.newPage();
      await page.setViewport({
        width: 794,
        height: 1123,
        deviceScaleFactor: 2,
      });

      const langs = ['it', 'en'];
      // Usiamo la porta dall'ambiente o fallback a 3000
      const port = process.env.PORT || 3000;
      const resolvedBaseUrl = baseUrl || `http://127.0.0.1:${port}`;

      for (const lang of langs) {
        const url = `${resolvedBaseUrl}/print-view?lang=${lang}&pdf=true`;
        console.log(`Generating PDF for ${lang} from ${url}`);

        await page.goto(url, { waitUntil: 'networkidle0' });

        const fileName = `CV_Ligetta_${lang}.pdf`;
        const pdfBuffer = await page.pdf({
          format: 'A4',
          printBackground: true,
          scale: 0.8,
          margin: { top: '0', bottom: '0', left: '0', right: '0' },
        });

        await this.writePdfCopies(fileName, pdfBuffer);
      }
    } finally {
      await browser.close();
    }
  }

  // --- LAYOUT DI STAMPA "PROFESSIONAL COMPATTO" ---
  generatePrintLayout(i18n: I18nContext): string {
    const leftColumn = this.getLeftColumn(i18n);
    const rightColumn = this.getRightColumn(i18n);

    return `
      <!DOCTYPE html>
      <html lang="${this.currentLanguage}">
      <head>
        <meta charset="UTF-8">
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
        <style>
            /* --- 1. SETUP GENERALE --- */
            @page { margin: 0; size: A4; }
            * { box-sizing: border-box; }
            
            body { 
                margin: 0; padding: 0; 
                font-family: 'Inter', sans-serif;
                background: #fff; 
                color: #334155;
                font-size: 9.5pt; 
                line-height: 1.35;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
                /* Gradiente per colonna infinita */
                background: linear-gradient(to right, #f8fafc 28%, #ffffff 28%);
            }

            /* --- 2. GRIGLIA --- */
            .print-container {
                display: grid;
                grid-template-columns: 28% 72%;
                width: 100%;
            }

            /* PADDING RIDOTTI */
            .print-sidebar { padding: 30px 20px; }
            .print-main { padding: 30px 35px; }

            /* --- 3. PULIZIA --- */
            .no-print, #nameTitleLeft, #nameTitleRight, .glitch-wrapper, #rightColumnRow, 
            .icon-save, .icon-language, .terminal-prompt, .cursor-blink, #placeholder, 
            .image-container::before, .image-container::after { 
                display: none !important; 
            }
            .row, .container, .col-md-4, .col-md-8 { margin: 0 !important; padding: 0 !important; display: block !important; width: auto !important; }

            /* --- 4. HEADER --- */
            /* RIMOSSO BORDO INFERIORE */
            .cv-header { margin-bottom: 20px; padding-bottom: 10px; }
            .cv-name { 
                font-size: 24pt; font-weight: 800; color: #0f172a; 
                text-transform: uppercase; margin: 0; line-height: 1;
            }
            .cv-role { 
                font-size: 11pt; color: #0ea5e9; font-weight: 600; 
                text-transform: uppercase; letter-spacing: 1px; margin-top: 5px;
            }

            /* --- 5. SIDEBAR (SPAZIOSA & ARIOSA) --- */
            .image-container {
                width: 200px !important; height: 200px !important;
                margin: 0 auto 40px auto !important; /* Più spazio sotto la foto */
                border-radius: 8px; overflow: hidden; 
                box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
            }
            .image-container img { width: 100%; height: 100%; object-fit: cover; }

            /* Titoli Sidebar */
            .sidebar-block h4, h4 {
                font-size: 9.5pt; font-weight: 700; color: #64748b;
                text-transform: uppercase; margin: 0 0 15px 0; /* Più spazio sotto il titolo */
                border-bottom: 1px solid #cbd5e1; padding-bottom: 5px;
            }
            
            /* Aumentato drasticamente il margine tra i blocchi laterali */
            .sidebar-block { margin-bottom: 50px; } 

            /* Contatti più spaziati */
            .sidebar-block p { display: flex; gap: 10px; margin-bottom: 12px; font-size: 9pt; }
            .sidebar-block i { color: #0ea5e9; }
            .sidebar-block a { text-decoration: none; color: inherit; }

            /* SKILLS (Pillole più grandi e spaziate) */
            .sidebar-block ul { padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 8px; }
            .sidebar-block ul li {
                background: #fff; border: 1px solid #cbd5e1;
                color: #334155; padding: 5px 10px; /* Pillole più grandi */
                border-radius: 4px; font-size: 8.5pt; font-weight: 600;
                margin: 0 !important;
            }
            .sidebar-block ul li::before { display: none; }

            /* Profilo con interlinea generosa */
            .profile-text { font-size: 9.5pt; text-align: left; line-height: 1.7; }

            /* --- 6. MAIN CONTENT --- */
            
            .section-title, .print-section-title {
                display: block !important;
                font-size: 10.5pt; font-weight: 700; color: #94a3b8;
                text-transform: uppercase; letter-spacing: 1px;
                margin: 20px 0 12px 0; border-bottom: 1px solid #e2e8f0;
                padding-bottom: 2px;
                background: none !important;
                text-shadow: none !important;
            }
            .section-title span { background: none !important; color: inherit !important; }

            .job-card { 
                margin-bottom: 12px; 
                break-inside: avoid;
            }
            h3 { 
                font-size: 11pt; font-weight: 700; color: #1e293b; margin: 0 0 2px 0; 
            }
            .job-meta { 
                font-size: 9pt; color: #0ea5e9; font-weight: 500; margin-bottom: 5px; display: block; 
            }

            ul.notomia-ul, ul.greenmarkers { padding-left: 14px; margin: 0; list-style: none; }
            ul li { margin-bottom: 2px; position: relative; font-size: 9.5pt; }
            ul li::before {
                content: "•"; color: #0ea5e9; font-weight: bold; 
                position: absolute; left: -14px;
            }

            /* --- 7. PRIVACY --- */
            .privacy {
                font-size: 7.5pt !important;
                color: #94a3b8 !important;
                margin-top: 20px !important;
                padding-top: 10px;
                border-top: 1px solid #f1f5f9;
                text-align: justify;
                line-height: 1.2 !important;
            }
        </style>
      </head>
      <body>
        <div class="print-container">
            <aside class="print-sidebar">
                ${leftColumn}
            </aside>

            <main class="print-main">
                <div class="cv-header">
                    <h1 class="cv-name">Gabriele Ligetta</h1>
                    <div class="cv-role">Backend Developer</div>
                </div>

                ${rightColumn}
            </main>
        </div>
      </body>
      </html>
    `;
  }

  dynamicHTMLCompile(i18n: I18nContext): string {
    const body = this.createBody(i18n);
    const head = this.createHead();
    const scripts = this.addScripts();
    // Nota: L'ID pdf_print qui rimane per backward compatibility,
    // ma lo script JS ora targetta #father
    return (
      '<html id="pdf_print" lang="' +
      this.currentLanguage +
      '">' +
      head +
      body +
      scripts +
      '</html>'
    );
  }

  addScripts(): string {
    return (
      '<script src="/jQuery"></script>' +
      '<script src="/bootstrapJS"></script>' +
      '<script src="/customJS"></script>' +
      `<script>
        document.addEventListener('DOMContentLoaded', () => {
          
          // 1. RILEVIAMO SE SIAMO IN MODALITÀ PDF
          const urlParams = new URLSearchParams(window.location.search);
          const isPdfMode = urlParams.get('pdf') === 'true';

          // --- TYPEWRITER (Effetto Digitazione Profilo) ---
          const typeWriterHTML = async (element, htmlContent, speed = 50) => {
             const cursor = document.createElement('span');
             cursor.className = 'cursor-blink';
             element.appendChild(cursor);

             const typeNode = async (node, parent) => {
                 if (node.nodeType === Node.TEXT_NODE) {
                     const text = node.textContent;
                     for (let i = 0; i < text.length; i++) {
                         cursor.remove();
                         parent.appendChild(document.createTextNode(text[i]));
                         parent.appendChild(cursor);
                         await new Promise(r => setTimeout(r, speed + Math.random() * 40));
                     }
                 } else if (node.nodeType === Node.ELEMENT_NODE) {
                     const newEl = document.createElement(node.tagName);
                     Array.from(node.attributes).forEach(attr => newEl.setAttribute(attr.name, attr.value));
                     cursor.remove();
                     parent.appendChild(newEl);
                     newEl.appendChild(cursor); 
                     for (let child of node.childNodes) { await typeNode(child, newEl); }
                 }
             };

             const tempDiv = document.createElement('div');
             tempDiv.innerHTML = htmlContent;
             for (let child of tempDiv.childNodes) { await typeNode(child, element); }
          };

          // --- LOGICA DI ESECUZIONE ---
          const profileText = document.querySelector('.profile-text');
          
          if(profileText) {
             if (isPdfMode) {
                 profileText.classList.add('terminal-active');
             } 
             else {
                 const originalContent = profileText.innerHTML.trim();
                 profileText.innerHTML = ''; 
                 const promptDiv = document.createElement('div');
                 promptDiv.className = 'terminal-prompt';
                 promptDiv.innerHTML = '<span style="color: #4ade80; font-weight: bold;">root@gligetta</span> <span style="color: #38bdf8; font-weight: bold;">~</span> <span style="color: #9ca3af;">%</span> pv -qL 20 profile.txt';
                 profileText.appendChild(promptDiv);
                 const contentDiv = document.createElement('div');
                 profileText.appendChild(contentDiv);
                 setTimeout(() => {
                     profileText.classList.add('terminal-active'); 
                     if(originalContent) typeWriterHTML(contentDiv, originalContent, 40); 
                 }, 100);
             }
          }
          
          // --- GLITCH GLOBALE ---
          if (!isPdfMode) {
              const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$*&"; 
              const glitchIcons = ["bi-bug-fill", "bi-exclamation-triangle-fill", "bi-lightning-fill", "bi-terminal-fill", "bi-code-slash", "bi-cpu-fill", "bi-wifi-off", "bi-qr-code", "bi-radioactive", "bi-incognito"];
              const glitchFlags = ["🏴‍☠️", "👾", "💀", "🚫", "⚠️", "🚩", "👁️‍🗨️"];

              // 1. Trova Target VELOCI
              const getAllFastTargets = () => {
                  const targets = [];
                  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
                  let node;
                  while(node = walker.nextNode()) {
                      if(node.nodeValue.trim().length > 0) {
                          const parent = node.parentNode;
                          if(parent.tagName !== 'SCRIPT' && 
                             parent.tagName !== 'STYLE' && 
                             !parent.closest('.terminal-active') && 
                             !parent.classList.contains('icon-language') && 
                             !parent.closest('.hacker-text')) {
                               targets.push({ type: 'text', item: node });
                          }
                      }
                  }
                  const icons = document.querySelectorAll('.bi');
                  icons.forEach(icon => { targets.push({ type: 'icon', item: icon }); });
                  const flags = document.querySelectorAll('.icon-language');
                  flags.forEach(flag => { targets.push({ type: 'flag', item: flag }); });
                  return targets;
              };

              // 2. Loop Glitch VELOCE
              const startGlitchLoop = () => {
                   const loopDelay = Math.floor(Math.random() * 1000) + 500;
                   setTimeout(() => {
                       const targets = getAllFastTargets();
                       if(targets.length === 0) { startGlitchLoop(); return; }
                       const numGlitches = Math.floor(Math.random() * 41) + 10;
                       for(let i=0; i<numGlitches; i++) {
                           const targetObj = targets[Math.floor(Math.random() * targets.length)];
                           
                           let elementToCheck = null;
                           if (targetObj.type === 'text') elementToCheck = targetObj.item.parentNode; 
                           else elementToCheck = targetObj.item; 
                           
                           if (elementToCheck && (elementToCheck.matches(':hover') || elementToCheck.closest('a:hover') || elementToCheck.closest('button:hover'))) continue;

                           if(targetObj.type === 'text') {
                               const node = targetObj.item;
                               if(!node._original) { node._original = node.nodeValue; node._activeGlitches = new Map(); }
                               const charIndex = Math.floor(Math.random() * node._original.length);
                               if(node._original[charIndex] === ' ') continue;
                               const glitchChar = chars[Math.floor(Math.random() * chars.length)];
                               node._activeGlitches.set(charIndex, glitchChar);
                               renderTextNode(node);
                               setTimeout(() => { node._activeGlitches.delete(charIndex); renderTextNode(node); }, 50 + Math.random() * 150);
                           }
                           else if(targetObj.type === 'icon') {
                               const iconEl = targetObj.item;
                               if(!iconEl._originalClass) iconEl._originalClass = iconEl.className;
                               const randomIcon = glitchIcons[Math.floor(Math.random() * glitchIcons.length)];
                               iconEl.className = \`bi \${randomIcon} \${iconEl.classList.contains('icon-save') ? 'icon-save' : ''}\`;
                               iconEl.style.color = (Math.random() > 0.5) ? '#ef4444' : '#22c55e';
                               setTimeout(() => { iconEl.className = iconEl._originalClass; iconEl.style.color = 'white'; }, 100 + Math.random() * 200);
                           }
                           else if(targetObj.type === 'flag') {
                               const flagEl = targetObj.item;
                               if(!flagEl._originalContent) flagEl._originalContent = flagEl.innerText;
                               flagEl.innerText = glitchFlags[Math.floor(Math.random() * glitchFlags.length)];
                               setTimeout(() => { flagEl.innerText = flagEl._originalContent; }, 150 + Math.random() * 200);
                           }
                       }
                       startGlitchLoop();
                   }, loopDelay);
              };

              const renderTextNode = (node) => {
                  if(!node._original) return;
                  const charArray = node._original.split('');
                  node._activeGlitches.forEach((char, index) => { if(charArray[index]) charArray[index] = char; });
                  node.nodeValue = charArray.join('');
              };

              // 3. Loop Glitch LENTO (FOTO)
              const startPhotoGlitchLoop = () => {
                  const photoDelay = Math.floor(Math.random() * 30000) + 30000;
                  setTimeout(() => {
                      const photoEl = document.querySelector('.image-container');
                      if(photoEl) {
                          const effectType = Math.floor(Math.random() * 3);
                          if (effectType === 0 || effectType === 2) photoEl.classList.add('glitch-effect-shake');
                          if (effectType === 1 || effectType === 2) photoEl.classList.add('glitch-effect-invert');
                          setTimeout(() => { photoEl.classList.remove('glitch-effect-shake', 'glitch-effect-invert'); }, 200 + Math.random() * 100); 
                      }
                      startPhotoGlitchLoop();
                  }, photoDelay);
              };

              startGlitchLoop();       
              startPhotoGlitchLoop();  
          } 

          // --- MATRIX DECODE SU HOVER ---
          const runMatrixDecode = (container) => { 
            if (container.classList.contains('is-decoding')) return;
            container.classList.add('is-decoding');
            
            const textNodes = [];
            const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null, false);
            let n;
            while (n = walker.nextNode()) {
                if (n.nodeValue.trim().length > 0) {
                    textNodes.push({ node: n, original: n.nodeValue, length: n.nodeValue.length });
                }
            }
            
            let iteration = 0;
            clearInterval(container.decodeInterval);
            
            const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$*&";
            container.decodeInterval = setInterval(() => {
              const maxLen = Math.max(...textNodes.map(t => t.length));
              textNodes.forEach(data => {
                  const currentText = data.original.split("").map((letter, index) => {
                      if (data.original[index] === ' ') return ' ';
                      if (index < iteration) return data.original[index]; 
                      return chars[Math.floor(Math.random() * chars.length)];
                  }).join("");
                  data.node.nodeValue = currentText;
              });
              if(iteration >= maxLen) { 
                clearInterval(container.decodeInterval);
                container.classList.remove('is-decoding');
                textNodes.forEach(data => data.node.nodeValue = data.original);
              }
              iteration += 1 / 2; 
            }, 30);
          };
          
          const hackers = document.querySelectorAll(".hacker-text");
          hackers.forEach(hacker => {
            hacker.onmouseenter = event => runMatrixDecode(event.currentTarget);
          });
          const titleRight = document.getElementById('nameTitleRight');
          if(titleRight) runMatrixDecode(titleRight);
          const titleLeft = document.getElementById('nameTitleLeft');
          if(titleLeft) runMatrixDecode(titleLeft);
          
          // --- NOTA: HO RIMOSSO IL BLOCCO DEL DOWNLOAD PDF DA QUI ---
          // Ora è gestito solo da custom.js per evitare doppi download.

        });
      </script>`
    );
  }

  // --- HTML HEADERS E GRID RIMANGONO INVARIATI ---
  createHead(): string {
    return (
      '<head>' +
      '<meta name="viewport" content="height=device-height, width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0, user-scalable=no">' +
      '<title>Gabriele Ligetta</title>' +
      '<link href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🦄</text></svg>" rel="icon">' +
      '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">' +
      '<link rel="stylesheet" href="/bootstrapCSS">' +
      '<link rel="preconnect" href="https://fonts.googleapis.com">' +
      '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
      '<link href="https://fonts.googleapis.com/css2?family=Blinker:wght@100;200;300;400;600;700;800;900&display=swap" rel="stylesheet">' +
      '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">' +
      '<link href="https://fonts.googleapis.com/css2?family=VT323&display=swap" rel="stylesheet">' +
      '<link rel="stylesheet" href="/css">' +
      '</head>'
    );
  }

  createBody(i18n: I18nContext): string {
    const grid = this.createGrid(i18n);
    return (
      '<body>' +
      grid +
      '<a href="#" id="mylanguageBtn" title="Language" class="no-print"></a>' +
      '<a href="#" id="myBtn" title="Download" type="pdf" class="no-print"></a>' +
      '</body>'
    );
  }

  createGrid(i18n: I18nContext): string {
    const htmlContent = this.getHTMLContent(i18n);
    // Nota: L'ID "father" qui è fondamentale per il funzionamento del PDF
    return (
      '          <div class="container">' +
      '            <div class="row">' +
      '              <div id="father" class="col-12 col-print-12 d-md-flex">' +
      htmlContent +
      '              </div>' +
      '            </div>' +
      '          </div>'
    );
  }

  getHTMLContent(i18n: I18nContext): string {
    const leftCoumn = this.getLeftColumn(i18n);
    const rightColumn = this.getRightColumn(i18n);
    return `
    <div class="col-md-4 col-print-4 col-sm-12 bg-grayish">
      ${leftCoumn}
    </div>
    <div class="col-md-8 col-print-8 col-sm-12 align-items-left justify-content-left">
      ${rightColumn}
    </div>
  `;
  }

  getRightColumn(i18n: I18nContext): string {
    return `
            <div id="rightColumnRow" class="row py-4 px-2 m-md-5">
              <div class="glitch-wrapper hide-sm text-center text-md-start">
                 <h1 id="nameTitleRight" class="glitch fw-bolder hacker-text" data-text="Gabriele Ligetta">Gabriele Ligetta</h1>
              </div>
            </div>

            <div class="row py-3 px-1 m-md-5 ml-md-4 lbb">
            
            <h2 class="section-title slateg blackmarkers hacker-text text-center text-md-start"><span>${i18n.t(this.currentLanguage + '.work_experiences')}</span></h2>
            
            <div class="job-card">
                <h3><span class="hacker-text">${i18n.t(this.currentLanguage + '.hnrg.experience')}</span></h3>
                <span class="job-meta">${i18n.t(this.currentLanguage + '.hnrg.dates')}</span>
                <ul class="notomia-ul greenmarkers">
                    <li><p>${i18n.t(this.currentLanguage + '.hnrg.skills.one')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.hnrg.skills.two')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.hnrg.skills.three')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.hnrg.skills.four')}</p></li>
                </ul>
            </div>

            <div class="job-card">
                <h3><span class="hacker-text">${i18n.t(this.currentLanguage + '.notomia.experience')}</span></h3>
                <span class="job-meta">${i18n.t(this.currentLanguage + '.notomia.dates')}</span>
                <ul class="notomia-ul greenmarkers">
                    <li><p>${i18n.t(this.currentLanguage + '.notomia.skills.one')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.notomia.skills.two')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.notomia.skills.three')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.notomia.skills.four')}</p></li>
                </ul>
            </div>

            <div class="job-card">
                <h3><span class="hacker-text">${i18n.t(this.currentLanguage + '.nextre.experience')}</span></h3>
                <span class="job-meta">${i18n.t(this.currentLanguage + '.nextre.dates')}</span>
                <ul class="notomia-ul greenmarkers">
                    <li><p>${i18n.t(this.currentLanguage + '.nextre.skills.one')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.nextre.skills.three')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.nextre.skills.four')}</p></li>
                </ul>
            </div>

            <div class="job-card">
                <h3><span class="hacker-text">${i18n.t(this.currentLanguage + '.zeratech.experience')}</span></h3>
                <span class="job-meta">${i18n.t(this.currentLanguage + '.zeratech.dates')}</span>
                <ul class="notomia-ul greenmarkers">
                    <li><p>${i18n.t(this.currentLanguage + '.zeratech.skills.one')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.zeratech.skills.three')}</p></li>
                </ul>
            </div>

            <h2 class="section-title slateg blackmarkers mt-5 hacker-text text-center text-md-start"><span>${i18n.t(this.currentLanguage + '.work_projects')}</span></h2>

            <div class="job-card">
                <h3><span class="hacker-text">${i18n.t(this.currentLanguage + '.fashion.experience')}</span></h3>
                <span class="job-meta">${i18n.t(this.currentLanguage + '.fashion.dates')}</span>
                <ul class="notomia-ul greenmarkers">
                    <li><p>${i18n.t(this.currentLanguage + '.fashion.skills.one')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.fashion.skills.two')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.fashion.skills.three')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.fashion.skills.four')}</p></li>
                </ul>
            </div>

            <div class="job-card">
                <h3><span class="hacker-text">${i18n.t(this.currentLanguage + '.falken.experience')}</span></h3>
                <span class="job-meta">${i18n.t(this.currentLanguage + '.falken.dates')}</span>
                <ul class="notomia-ul greenmarkers">
                    <li><p>${i18n.t(this.currentLanguage + '.falken.skills.one')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.falken.skills.two')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.falken.skills.three')}</p></li>
                </ul>
            </div>

            <div class="job-card">
                <h3><span class="hacker-text">${i18n.t(this.currentLanguage + '.legalAi.experience')}</span></h3>
                <span class="job-meta">${i18n.t(this.currentLanguage + '.legalAi.dates')}</span>
                <ul class="notomia-ul greenmarkers">
                    <li><p>${i18n.t(this.currentLanguage + '.legalAi.skills.one')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.legalAi.skills.two')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.legalAi.skills.three')}</p></li>
                </ul>
            </div>

            <h2 class="section-title slateg blackmarkers mt-5 hacker-text text-center text-md-start"><span>${i18n.t(this.currentLanguage + '.personal_experiences')}</span></h2>
            
            <div class="job-card">
                <h3><span class="hacker-text">${i18n.t(this.currentLanguage + '.lestapenna.experience')}</span></h3>
                <span class="job-meta">${i18n.t(this.currentLanguage + '.lestapenna.dates')}</span>
                <ul class="notomia-ul greenmarkers">
                    <li><p>${i18n.t(this.currentLanguage + '.lestapenna.skills.one')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.lestapenna.skills.two')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.lestapenna.skills.three')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.lestapenna.skills.four')}</p></li>
                </ul>
            </div>

            <div class="job-card">
                <h3><span class="hacker-text">${i18n.t(this.currentLanguage + '.oneSpellPerRound.experience')}</span></h3>
                <span class="job-meta">${i18n.t(this.currentLanguage + '.oneSpellPerRound.dates')}</span>
                <ul class="notomia-ul greenmarkers">
                    <li><p>${i18n.t(this.currentLanguage + '.oneSpellPerRound.skills.one')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.oneSpellPerRound.skills.two')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.oneSpellPerRound.skills.three')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.oneSpellPerRound.skills.four')}</p></li>
                </ul>
            </div>

            <div class="job-card">
                <h3><span class="hacker-text">${i18n.t(this.currentLanguage + '.gligetta.experience')}</span></h3>
                <span class="job-meta">${i18n.t(this.currentLanguage + '.gligetta.dates')}</span>
                <ul class="notomia-ul greenmarkers">
                    <li><p>${i18n.t(this.currentLanguage + '.gligetta.skills.one')}</p></li>
                </ul>
            </div>

            <div class="job-card">
                <h3><span class="hacker-text">${i18n.t(this.currentLanguage + '.tradingBot.experience')}</span></h3>
                <span class="job-meta">${i18n.t(this.currentLanguage + '.tradingBot.dates')}</span>
                <ul class="notomia-ul greenmarkers">
                    <li><p>${i18n.t(this.currentLanguage + '.tradingBot.skills.one')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.tradingBot.skills.two')}</p></li>
                </ul>
            </div>

            <h2 class="section-title slateg blackmarkers mt-5 hacker-text text-center text-md-start"><span>${i18n.t(this.currentLanguage + '.school_experiences')}</span></h2>
             
            <div class="job-card">
                <h3><span class="hacker-text">${i18n.t(this.currentLanguage + '.school_0')}</span></h3>
                <span class="job-meta">${i18n.t(this.currentLanguage + '.school_0_dates')}</span>
            </div>

            <div class="job-card">
                <h3><span class="hacker-text">${i18n.t(this.currentLanguage + '.school_1')}</span></h3>
                <span class="job-meta">${i18n.t(this.currentLanguage + '.school_1_dates')}</span>
            </div>
            
            <div class="job-card">
                <h3><span class="hacker-text">${i18n.t(this.currentLanguage + '.school_2')}</span></h3>
                <span class="job-meta">${i18n.t(this.currentLanguage + '.school_2_dates')}</span>
            </div>

            <div class="row m-5 ml-4">
            <p class="mt-5 privacy">${i18n.t(this.currentLanguage + '.privacy_footer')}</p>
            </div>
            </div>`;
  }

  getLeftColumn(i18n: I18nContext): string {
    return `
     <div class="d-flex flex-column align-items-center w-100" style="padding-bottom: 3rem;">
       
       <h1 id="nameTitleLeft" class="fw-bolder slateg text-center hide-md mb-4 hacker-text">Gabriele Ligetta</h1>
       
       <div class="image-container d-flex-center" onclick="fadeIn()">
         <span id="placeholder" class="unselectable no-print">${i18n.t(this.currentLanguage + '.click_to_image')}</span>
         <img src="/image" class="img-fluid unselectable" title="${i18n.t(this.currentLanguage + '.click_to_image')}" alt="image">
       </div>
       
       <div class="sidebar-block">
         <div class="sidebar-divider"></div> 
         <h4 class="unselectable hacker-text">${i18n.t(this.currentLanguage + '.contacts')}</h4>
         
         <p class="unselectable"><i class="bi bi-geo-alt-fill"></i><span>${i18n.t(this.currentLanguage + '.address')}</span></p>
         <p class="unselectable"><i class="bi bi-envelope-at-fill"></i><a href="mailto:gabligetta@gmail.com" target="_blank">${i18n.t(this.currentLanguage + '.mail')}</a></p>
         <p class="unselectable"><i class="bi bi-github"></i><a href="https://github.com/gabrieleligetta" target="_blank">${i18n.t(this.currentLanguage + '.personal_projects')}</a></p>
         <p class="unselectable"><i class="bi bi-linkedin"></i><a href="https://www.linkedin.com/in/%E2%80%8E-gabriele-ligetta-114271182/" target="_blank">LinkedIn</a></p>
       </div>
        
        <div class="sidebar-block">
           <div class="sidebar-divider"></div> 
           <h4 class="hacker-text">${i18n.t(this.currentLanguage + '.prof_profile')}</h4>
           
           <div class="profile-text">${i18n.t(this.currentLanguage + '.prof_profile_content')}</div>

        </div>

        <div class="sidebar-block" style="border-bottom: none;">
           <div class="sidebar-divider"></div> 
           <h4 class="hacker-text">${i18n.t(this.currentLanguage + '.skills_title')}</h4>
           <ul>
             <li>Node.js</li>
             <li>TypeScript</li>
             <li>NestJS</li>
             <li>AdonisJS</li>
             <li>AWS (Lambda, ECS)</li>
             <li>PostgreSQL</li>
             <li>MongoDB, DynamoDB</li>
             <li>Redis, Bull</li>
             <li>Kafka, RabbitMQ</li>
             <li>GraphQL</li>
             <li>Python, FastAPI</li>
             <li>LLM, RAG</li>
             <li>Docker</li>
             <li>Datadog</li>
             <li>PHP, Laravel</li>
          </ul>
        </div>

      </div>`;
  }
}
