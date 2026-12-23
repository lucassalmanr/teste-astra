const $ = selector => document.querySelector(selector);
const { instagram, whatsappVerificado, capa, doces, galeria, mensagem } = confeitaria;
const perfil = 'https://www.instagram.com/' + instagram + '/';
const whatsappAtivo = /^55[1-9]\d\d{8,9}$/.test(whatsappVerificado);
for (const link of document.querySelectorAll('.social, .quote')) {
  link.href = perfil;
  if (link.classList.contains('quote')) link.setAttribute('aria-label', 'Pedir orçamento pelo Direct do Instagram');
}
$('#handle').textContent = '@' + instagram;
$('.zap').hidden = !whatsappAtivo;
const cover = $('#cover');
cover.alt = capa.alt;
if (capa.pequena) {
  cover.sizes = '(max-width: 760px) 86vw, (max-width: 1380px) 44vw, 600px';
  cover.srcset = capa.pequena + ' 680w, ' + capa.foto + ' 1190w';
}
cover.src = capa.foto;

const produto = $('#doce');
const quantidade = $('#quantidade');
const data = $('#data');
const texto = $('#mensagem');
const aviso = $('[role="status"]');
const limpar = $('#limpar');
const hoje = new Date();
data.min = [hoje.getFullYear(), String(hoje.getMonth()+1).padStart(2,'0'), String(hoje.getDate()).padStart(2,'0')].join('-');

function atualizar() {
  const dia = data.value && data.validity.valid ? data.value.split('-').reverse().join('/') : '';
  const qtd = quantidade.value;
  texto.textContent = mensagem
    .replace('[produto]', produto.value.toLocaleLowerCase('pt-BR') || '[produto]')
    .replace('[data]', dia || '[data]')
    .replace('[quantidade]', qtd ? qtd + (qtd === '1' ? ' unidade' : ' unidades') : '[quantidade]');
  aviso.textContent = data.validity.rangeUnderflow ? 'Escolha a data de hoje ou uma data futura.' : '';
  limpar.hidden = !(produto.value || data.value || qtd);
  if (whatsappAtivo) $('.zap').href = 'https://wa.me/' + whatsappVerificado + '?text=' + encodeURIComponent(texto.textContent);
}
$('.fields').addEventListener('input', () => {
  quantidade.value = quantidade.value.replace(/\D/g, '').replace(/^0+/, '');
  atualizar();
});
limpar.addEventListener('click', () => {
  produto.value = quantidade.value = data.value = '';
  atualizar();
  produto.focus();
});
$('#copiar').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(texto.textContent);
  } catch {
    const selecionado = window.getSelection();
    selecionado.selectAllChildren(texto);
    if (!document.execCommand('copy')) {
      aviso.textContent = 'A mensagem está selecionada. Use a opção Copiar do seu dispositivo.';
      return;
    }
    selecionado.removeAllRanges();
  }
  aviso.textContent = 'Mensagem copiada! Agora é só colar no Direct.';
});

function miniatura(item) {
  const img = new Image();
  img.alt = item.alt;
  img.loading = 'lazy';
  img.src = item.foto;
  return img;
}
for (const doce of doces) {
  produto.add(new Option(doce.nome, doce.nome));
  const card = document.createElement('a');
  card.href = '#encomendar';
  card.innerHTML = '<div class="thumb"></div><h3><span></span><svg class="ne"><use href="#arr"/></svg></h3><p></p>';
  card.querySelector('.thumb').append(miniatura(doce));
  if (doce.miniatura) card.querySelector('.thumb').classList.add('medalhao');
  card.querySelector('span').textContent = doce.nome;
  card.querySelector('p').textContent = doce.descricao;
  card.setAttribute('aria-label', 'Preparar orçamento para ' + doce.nome);
  card.addEventListener('click', () => {
    produto.value = doce.nome;
    atualizar();
  });
  $('.products').append(card);
}
atualizar();

const modal = $('dialog');
let posicao = 0;
function verFoto(indice) {
  posicao = (indice + galeria.length) % galeria.length;
  const foto = galeria[posicao];
  $('figure img').src = foto.foto;
  $('figure img').alt = foto.alt;
  $('figcaption').textContent = (posicao + 1) + ' / ' + galeria.length;
}
galeria.forEach((item, i) => {
  const button = document.createElement('button');
  button.innerHTML = '<svg><use href="#zoom"/></svg>';
  button.setAttribute('aria-label', 'Ampliar foto ' + (i+1) + '. ' + item.alt);
  button.append(miniatura(item));
  button.addEventListener('click', () => {
    verFoto(i);
    modal.showModal();
  });
  $('.photos').append(button);
});
$('.exit').onclick = () => modal.close();
modal.onclick = e => { if (e.target === modal) modal.close(); };
$('.prev').onclick = () => verFoto(posicao - 1);
$('.next').onclick = () => verFoto(posicao + 1);
modal.onkeydown = e => {
  if (e.key === 'ArrowLeft') verFoto(posicao - 1);
  if (e.key === 'ArrowRight') verFoto(posicao + 1);
};
let touch;
modal.ontouchstart = e => { touch = e.touches[0].clientX; };
modal.ontouchend = e => {
  const delta = e.changedTouches[0].clientX - touch;
  if (Math.abs(delta) > 55) verFoto(posicao - Math.sign(delta));
};

const menu = $('#menu');
const burger = $('.burger');
function abrirMenu(aberto) {
  menu.classList.toggle('open', aberto);
  burger.setAttribute('aria-expanded', aberto);
  burger.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
}
burger.onclick = () => {
  abrirMenu(!menu.classList.contains('open'));
  if (menu.classList.contains('open')) menu.querySelector('a').focus();
};
document.addEventListener('click', e => {
  if (!burger.contains(e.target)) abrirMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {
    abrirMenu(false);
    burger.focus();
  }
});
const links = Array.from(menu.querySelectorAll('a'));
const secoes = links.map(link => $(link.hash));
const atalho = $('.floating');
function navegar() {
  const atual = secoes.findLastIndex(sec => sec.getBoundingClientRect().top <= innerHeight * 0.35);
  const final = innerHeight + scrollY >= document.documentElement.scrollHeight - 3;
  const ativo = links[final ? links.length - 1 : Math.max(0, atual)];
  if (!ativo.hasAttribute('aria-current')) {
    menu.querySelector('[aria-current]')?.removeAttribute('aria-current');
    ativo.setAttribute('aria-current', 'location');
  }
  atalho.hidden = $('.intro .quote').getBoundingClientRect().bottom > 65 ||
    $('.editor').getBoundingClientRect().top < innerHeight - 70;
}
window.addEventListener('scroll', navegar, {passive:true});
window.addEventListener('resize', navegar);
window.addEventListener('pageshow', navegar);
navegar();
