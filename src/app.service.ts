import { Injectable } from '@nestjs/common';
import { I18nContext } from 'nestjs-i18n';

@Injectable()
export class AppService {
  currentLanguage = 'it';

  dynamicHTMLCompile(i18n: I18nContext): string {
    const body = this.createBody(i18n);
    const head = this.createHead();
    const scripts = this.addScripts();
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
      '<script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.8.0/html2pdf.bundle.min.js" integrity="sha512-w3u9q/DeneCSwUDjhiMNibTRh/1i/gScBVp2imNVAMCt6cUHIw6xzhzcPFIaL3Q1EbI2l+nu17q2aLJJLo4ZYg==" crossorigin="anonymous" referrerpolicy="no-referrer"></script>' +
      '<script src="/customJS"></script>' +
      
      `<script>
        document.addEventListener('DOMContentLoaded', () => {
          
          // --- FUNZIONE TYPEWRITER ---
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
                         // Velocità lenta e variabile
                         await new Promise(r => setTimeout(r, speed + Math.random() * 40));
                     }
                 } else if (node.nodeType === Node.ELEMENT_NODE) {
                     const newEl = document.createElement(node.tagName);
                     Array.from(node.attributes).forEach(attr => newEl.setAttribute(attr.name, attr.value));
                     
                     cursor.remove();
                     parent.appendChild(newEl);
                     newEl.appendChild(cursor); 
                     
                     for (let child of node.childNodes) {
                         await typeNode(child, newEl);
                     }
                 }
             };

             const tempDiv = document.createElement('div');
             tempDiv.innerHTML = htmlContent;

             for (let child of tempDiv.childNodes) {
                 await typeNode(child, element);
             }
          };

          // --- AVVIO TERMINALE ---
          const profileText = document.querySelector('.profile-text');
          
          if(profileText) {
             const originalContent = profileText.innerHTML.trim();
             profileText.innerHTML = '';
             
             // PROMPT MAC STYLE
             const promptDiv = document.createElement('div');
             promptDiv.className = 'terminal-prompt';
             promptDiv.innerHTML = '<span style="color: #4ade80; font-weight: bold;">gligetta@Gabriele-Ligetta</span> <span style="color: #38bdf8; font-weight: bold;">~</span> <span style="color: #9ca3af;">%</span> cat profile.txt';
             profileText.appendChild(promptDiv);
             
             const contentDiv = document.createElement('div');
             profileText.appendChild(contentDiv);

             setTimeout(() => {
                 profileText.classList.add('terminal-active'); 
                 if(originalContent) {
                    typeWriterHTML(contentDiv, originalContent, 40); 
                 }
             }, 100);
          }
          
          // --- EFFETTI HACKER (Matrix + Glitch) CORRETTI ---
          
          // Usiamo un set di caratteri più "stretti" per evitare che la riga esploda in larghezza
          const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$*&"; 

          const runMatrixDecode = (element) => { 
            if (element.classList.contains('is-decoding')) return;
            let iteration = 0;
            const originalText = element.dataset.value; 
            if(!originalText) return; 
            
            element.classList.add('is-decoding');
            clearInterval(element.decodeInterval);
            
            element.decodeInterval = setInterval(() => {
              element.innerText = originalText.split("").map((letter, index) => {
                  // SE È UNO SPAZIO, RESTA UNO SPAZIO (Mantiene la formattazione e gli a-capo)
                  if (originalText[index] === ' ') return ' ';
                  
                  // Se l'iterazione ha superato l'indice, mostra la lettera originale
                  if(index < iteration) return originalText[index];
                  
                  // Altrimenti mostra un carattere random
                  return chars[Math.floor(Math.random() * chars.length)];
              }).join("");
              
              if(iteration >= originalText.length) { 
                clearInterval(element.decodeInterval);
                element.classList.remove('is-decoding');
              }
              
              // Decodifica più veloce
              iteration += 1 / 2; 
            }, 30);
          };

          const startRandomGlitch = (element) => { 
              // Glitch meno frequenti (tra 2s e 6s)
              const randomDelay = Math.floor(Math.random() * 4000) + 2000;
              
              setInterval(() => {
                 if(element.classList.contains('is-decoding') || element.matches(':hover')) return;
                 
                 const originalText = element.dataset.value;
                 if(!originalText) return;
                 
                 // Scegli un indice a caso
                 const charIndex = Math.floor(Math.random() * originalText.length);
                 
                 // IMPORTANTE: Se capita su uno spazio, non fare nulla (non glitchare gli spazi)
                 if(originalText[charIndex] === ' ') return;
                 
                 // Crea la stringa corrotta
                 const glitchChar = chars[Math.floor(Math.random() * chars.length)];
                 const arr = originalText.split('');
                 arr[charIndex] = glitchChar;
                 element.innerText = arr.join('');
                 
                 // Ripristina velocemente
                 setTimeout(() => {
                     if(!element.classList.contains('is-decoding')) element.innerText = originalText;
                 }, 50 + Math.random() * 100);
                 
              }, randomDelay);
          };

          // Inizializzazione
          const hackers = document.querySelectorAll(".hacker-text");
          hackers.forEach(hacker => {
            hacker.dataset.value = hacker.innerText; 
            hacker.onmouseenter = event => runMatrixDecode(event.target);
            startRandomGlitch(hacker);
          });
          
          // Esegui sui titoli principali
          const titleRight = document.getElementById('nameTitleRight');
          if(titleRight) runMatrixDecode(titleRight);
          const titleLeft = document.getElementById('nameTitleLeft');
          if(titleLeft) runMatrixDecode(titleLeft);
          
        });
      </script>`
    );
  }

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
            <div id="rightColumnRow" class="row m-5">
              <div class="glitch-wrapper hide-sm">
                 <h1 id="nameTitleRight" class="glitch fw-bolder hacker-text" data-text="Gabriele Ligetta">Gabriele Ligetta</h1>
              </div>
            </div>

            <div class="row m-5 ml-4 lbb">
            
            <h2 class="section-title slateg blackmarkers hacker-text"><span>${i18n.t(this.currentLanguage + '.work_experiences')}</span></h2>
            
            <div class="job-card">
                <h3><span class="hacker-text">${i18n.t(this.currentLanguage + '.notomia.experience')}</span></h3>
                <span class="job-meta">${i18n.t(this.currentLanguage + '.notomia.dates')}</span>
                <ul class="notomia-ul greenmarkers">
                    <li><p>${i18n.t(this.currentLanguage + '.notomia.skills.one')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.notomia.skills.three')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.notomia.skills.five')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.notomia.skills.six')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.notomia.skills.seven')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.notomia.skills.eight')}</p></li>
                    <li><p>${i18n.t(this.currentLanguage + '.notomia.skills.nine')}</p></li>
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

            <h2 class="section-title slateg blackmarkers mt-5 hacker-text"><span>${i18n.t(this.currentLanguage + '.personal_experiences')}</span></h2>
            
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

            <h2 class="section-title slateg blackmarkers mt-5 hacker-text"><span>${i18n.t(this.currentLanguage + '.school_experiences')}</span></h2>
             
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
         <p class="unselectable"><i class="bi bi-phone-fill"></i><span>${i18n.t(this.currentLanguage + '.phone')}</span></p>
         <p class="unselectable"><i class="bi bi-envelope-at-fill"></i><a href="mailto:gabligetta@gmail.com" target="_blank">${i18n.t(this.currentLanguage + '.mail')}</a></p>
         <p class="unselectable"><i class="bi bi-github"></i><a href="https://github.com/gabrieleligetta" target="_blank">${i18n.t(this.currentLanguage + '.personal_projects')}</a></p>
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
             <li>Node.JS</li>
             <li>Nest.JS</li>
             <li>TypeScript</li>
             <li>Amazon AWS</li>
             <li>PHP</li>
             <li>GraphQL</li>
             <li>SQL/noSQL</li>
             <li>Laravel</li>
             <li>Prestashop</li>
             <li>Magento 2</li>
             <li>HTML, CSS, Javascript</li>
             <li>Bootstrap</li>
          </ul>
        </div>

      </div>`;
  }
}
