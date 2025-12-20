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
          
          // --- TYPEWRITER ---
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

          const profileText = document.querySelector('.profile-text');
          if(profileText) {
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
          
          // --- GLITCH GLOBALE ---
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
                      if(parent.tagName !== 'SCRIPT' && parent.tagName !== 'STYLE' && !parent.closest('.terminal-active') && !parent.classList.contains('icon-language') && !parent.closest('.hacker-text')) {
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
                       
                       // SAFE CHECK HOVER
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

          // --- FIX MATRIX DECODE (PRESERVA LINK E HTML) ---
          const runMatrixDecode = (container) => { 
            if (container.classList.contains('is-decoding')) return;
            container.classList.add('is-decoding');

            // 1. Trova TUTTI i nodi di testo dentro il contenitore (anche dentro <a> o <b>)
            const textNodes = [];
            const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null, false);
            let n;
            while (n = walker.nextNode()) {
                if (n.nodeValue.trim().length > 0) {
                    textNodes.push({
                        node: n,
                        original: n.nodeValue, // Salviamo il testo originale di questo nodo
                        length: n.nodeValue.length
                    });
                }
            }

            let iteration = 0;
            clearInterval(container.decodeInterval);

            container.decodeInterval = setInterval(() => {
              // Animiamo ogni nodo di testo individualmente
              const maxLen = Math.max(...textNodes.map(t => t.length));
              
              textNodes.forEach(data => {
                  const currentText = data.original.split("").map((letter, index) => {
                      if (data.original[index] === ' ') return ' ';
                      // Logica Matrix: se l'indice è < iteration, mostra la lettera vera, altrimenti random
                      if (index < iteration) return data.original[index]; 
                      return chars[Math.floor(Math.random() * chars.length)];
                  }).join("");
                  
                  // Scriviamo SOLO nel nodo di testo, preservando il tag padre (<a>, <b>, ecc)
                  data.node.nodeValue = currentText;
              });

              // Fine animazione
              if(iteration >= maxLen) { 
                clearInterval(container.decodeInterval);
                container.classList.remove('is-decoding');
                // Ripristino finale pulito
                textNodes.forEach(data => data.node.nodeValue = data.original);
              }
              
              iteration += 1.2;
            }, 30);
          };

          const hackers = document.querySelectorAll(".hacker-text");
          hackers.forEach(hacker => {
            // Non usiamo più dataset.value globale, ma leggiamo i nodi al volo
            hacker.onmouseenter = event => runMatrixDecode(event.currentTarget);
          });
          
          // Eseguiamo l'animazione all'avvio per i titoli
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
            <div id="rightColumnRow" class="row py-4 px-2 m-md-5">
              <div class="glitch-wrapper hide-sm text-center text-md-start">
                 <h1 id="nameTitleRight" class="glitch fw-bolder hacker-text" data-text="Gabriele Ligetta">Gabriele Ligetta</h1>
              </div>
            </div>

            <div class="row py-3 px-1 m-md-5 ml-md-4 lbb">
            
            <h2 class="section-title slateg blackmarkers hacker-text text-center text-md-start"><span>${i18n.t(this.currentLanguage + '.work_experiences')}</span></h2>
            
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

            <h2 class="section-title slateg blackmarkers mt-5 hacker-text text-center text-md-start"><span>${i18n.t(this.currentLanguage + '.personal_experiences')}</span></h2>
            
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
