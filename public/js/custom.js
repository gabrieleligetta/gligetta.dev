$(document).ready(function () {
  const userLanguage = $('html').attr('lang');
  const langButton = $('#mylanguageBtn');
  const saveButton = $('#myBtn');

  // --- MODIFICA QUI: Usiamo le icone Bootstrap (bi-) invece delle emoji testuali per il Salva ---
  // Questo permette allo script in app.service.ts di trattarle come icone da glitchare
  if (userLanguage === 'it') {
    saveButton.append('<i class="bi bi-floppy2-fill icon-save" style="color: white"></i>');
    langButton.append(
      '<span class="icon-language" style="color: white; cursor: pointer;">🇬🇧</span>',
    );
    langButton.attr('href', '?lang=en');
  } else {
    saveButton.append('<i class="bi bi-floppy2-fill icon-save" style="color: white"></i>');
    langButton.append(
      '<span class="icon-language" style="color: white; cursor: pointer;">🇮🇹</span>',
    );
    langButton.attr('href', '?lang=it');
  }
  
  console.log(userLanguage);
  
  if ($(window).width() < 991) {
    $('.container').removeClass('container').addClass('container-fluid');
  } else {
    $('.container-fluid').removeClass('container-fluid').addClass('container');
  }
  $(window).resize(function () {
    if ($(window).width() < 991) {
      $('.container').removeClass('container').addClass('container-fluid');
    } else {
      $('.container-fluid')
        .removeClass('container-fluid')
        .addClass('container');
    }
  });
  document.getElementById('myBtn').addEventListener('click', function (event) {
    event.preventDefault(); 
    const content = $('#pdf_print');
    content.addClass('pdf-print');
    const options = {
      margin: 0,
      filename: 'CV_Ligetta.pdf',
      image: { type: 'jpeg', quality: 1 },
      jsPDF: { unit: 'mm', format: 'a3', orientation: 'portrait' },
    };

    html2pdf(content.html(), options);
    content.removeClass('pdf-print');
  });
});

function fadeIn() {
  const image = document.querySelector('.img-fluid');
  const placeHolder = document.querySelector('#placeholder');
  image.style.display = image.style.display === 'block' ? 'none' : 'block';
  placeHolder.style.display =
    placeHolder.style.display === 'none' ? 'block' : 'none';
}
