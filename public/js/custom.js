$(document).ready(function () {
  const userLanguage = $('html').attr('lang');
  const langButton = $('#mylanguageBtn');
  const saveButton = $('#myBtn');

  // --- ICONA SALVATAGGIO ---
  saveButton.append('<i class="bi bi-floppy2-fill icon-save" style="color: white"></i>');

  // --- LINGUA: TESTO "HACKER STYLE" ---
  const textStyle = `
      color: white; 
      cursor: pointer; 
      font-family: var(--font-mono), monospace; 
      font-weight: 800; 
      font-size: 20px; 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      width: 60px; 
      height: 60px; 
      padding: 0;
      border-radius: 50%;
  `;

  if (userLanguage === 'it') {
    langButton.attr('href', '?lang=en');
    langButton.attr('title', 'Switch to English'); 
    langButton.append(`<span class="icon-language" style="${textStyle}">EN</span>`);
  } else {
    langButton.attr('href', '?lang=it');
    langButton.attr('title', 'Passa all\'Italiano');
    langButton.append(`<span class="icon-language" style="${textStyle}">IT</span>`);
  }
  
  if ($(window).width() < 991) {
    $('.container').removeClass('container').addClass('container-fluid');
  } else {
    $('.container-fluid').removeClass('container-fluid').addClass('container');
  }
  $(window).resize(function () {
    if ($(window).width() < 991) {
      $('.container').removeClass('container').addClass('container-fluid');
    } else {
      $('.container-fluid').removeClass('container-fluid').addClass('container');
    }
  });

  // --- PDF LISTENER ---
  const pdfBtn = document.getElementById('myBtn');
  if(pdfBtn) {
      const newBtn = pdfBtn.cloneNode(true);
      pdfBtn.parentNode.replaceChild(newBtn, pdfBtn);
      
      newBtn.addEventListener('click', function (event) {
        event.preventDefault(); 
        
        // @ts-ignore
        const currentLang = $('html').attr('lang') || 'it';
        const fileName = `CV_Ligetta_${currentLang}.pdf`;
        
        console.log(`Attempting to download: /${fileName}`);

        const link = document.createElement('a');
        link.href = `/${fileName}`; 
        link.target = '_blank';
        link.setAttribute('download', fileName); // Forziamo l'attributo
        document.body.appendChild(link);
        
        link.click();
        
        setTimeout(() => {
            document.body.removeChild(link);
        }, 100);
      });
  }
});

function fadeIn() {
  const image = document.querySelector('.img-fluid');
  const placeHolder = document.querySelector('#placeholder');
  image.style.display = image.style.display === 'block' ? 'none' : 'block';
  placeHolder.style.display =
    placeHolder.style.display === 'none' ? 'block' : 'none';
}
