# Widen E-commerce (página de vendas)

Nova versão da página https://widencreative.com/ecommerce/ (antes no WordPress/Elementor), com o mesmo design, as mesmas fontes e o mesmo sistema de movimento do novo site da Widen (`Downloads\novo site widen`). O conteúdo veio do export do Elementor (`Downloads\Página Ecommerce.json`).

**Tema claro** (pedido em 30/11): fundo branco, seções alternadas em cinza-claro (`--fundo-alt`) e títulos em laranja escuro (`--l4`) para ter contraste. As cores ficam nos tokens do topo de `assets/css/site.css`. Os cards de solução, a faixa laranja, a chamada final e os botões verdes não mudaram. A fita escura das faixas cruzadas ficou escura de propósito, como contraste. O logo do cabeçalho e do rodapé é `logo-widen-escuro.webp`, a variação com o texto em grafite.

HTML + CSS + JavaScript puro. Única dependência: Lenis 1.1.20 (rolagem suave), já em `assets/js/lenis.min.js`.

## Ver no computador
Abra um servidor local nesta pasta. Abrindo o `index.html` direto, o Chrome bloqueia as fontes.

    npx serve .

## Publicar
A pasta inteira vai para `/ecommerce/` do domínio: os caminhos são relativos e o canonical já aponta para `https://widencreative.com/ecommerce/`.
Se o site principal novo for para a raiz, inclua `https://widencreative.com/ecommerce/` no `sitemap.xml` dele. O `sitemap.xml` e o `robots.txt` desta pasta só valem se a página for publicada num domínio próprio.

## Formulário
Cada envio abre o WhatsApp e, em paralelo, faz um POST em JSON para o webhook do n8n (`assets/js/site.js` → `WEBHOOK_URL`). O envio leva `origem: "ecommerce"` e as UTMs da URL. Se o webhook falhar, o WhatsApp abre do mesmo jeito.

O servidor guarda `site.js` e `site.css` em cache por 1 ano. Ao alterar um deles, mude o `?v=` no `index.html` e envie os dois arquivos.

## O que falta preencher

| O quê | Onde |
|---|---|
| IDs do Google (GA4 e Ads) e rótulos de conversão | `assets/js/site.js` → `GA4_ID`, `ADS_ID`, `ADS_ROTULO_FORM`, `ADS_ROTULO_WHATS` |
| Link do TikTok | `index.html`, rodapé (`href="#"`) |
| Validar respostas do FAQ | As 3 primeiras vieram da página antiga; as outras 5 foram adaptadas do FAQ do site principal. Ao mudar, atualize também o JSON-LD `FAQPage` no `<head>`. |

## O que mudou em relação à página antiga
- Corrigido: "ESPECALISTA" nos botões, "Seguimento" no formulário, link quebrado do Vinícius do Consórcio, links sem `https://` (Amazing Smiles e ISI Semijoias).
- WhatsApp (27) 99697-1809 em todos os links (o rodapé antigo mostrava (31) 98629-1684). O ano do rodapé é automático.
- Formulário: nome, loja, WhatsApp com máscara, segmento (as mesmas opções de e-commerce da página antiga) e faturamento em pílulas.
- FAQ: de 2 para 8 perguntas.
- Novas seções: números, credenciais (Google Partner Premier e Meta Business Partner), plataformas e logos de clientes.

## Imagens
- `assets/img/ecom-*.webp`: ilustrações da página antiga (versões de 1080 e 640 px).
- `assets/img/plataformas/`: logos das plataformas, recortados da página antiga. A maioria só existia em 93×55 px; se conseguir os logos oficiais em SVG, é só trocar o arquivo com o mesmo nome. O tamanho de cada logo se ajusta no `style="--h:..."` da tag.
- As fotos de cases, equipe, Nathan e selos são as mesmas do site principal.
- `assets/img/og-image.jpg`: imagem de compartilhamento (1200×630) feita para esta página.

## Movimento
- Sem JS ou com "reduzir movimento" ativado no sistema, a página aparece inteira e parada.
- A abertura (cortinas) roda só na primeira visita de cada sessão.
- Os estados iniciais das animações ficam sob a classe `.motion` em `assets/css/site.css`; os componentes próprios desta página ficam no bloco "E-COMMERCE" do mesmo arquivo.
