# Eloy Conecta — PWA Escolar Demonstrativo

Protótipo acadêmico de Progressive Web App (PWA) desenvolvido para a **Escola Parceira**. Funciona **100% offline** após o primeiro carregamento, utilizando **IndexedDB** para persistência local e **vite-plugin-pwa (Workbox)** para cache de recursos estáticos e instalação como aplicativo nativo.

> **Aviso demonstrativo:** Este projeto não possui servidor ou integração com a secretaria real da escola. Todos os dados são fictícios e ficam armazenados apenas no navegador e dispositivo onde foram cadastrados.

## Credenciais de Demonstração

- **Conta principal pronta:** Matrícula `ELOY2026001` · Nascimento `15/05/2008` · Senha inicial `123456`
- **Conta de teste para Primeiro Acesso (sem senha inicial):** Matrícula `ELOY2026002` · Nascimento `22/09/2008`

## Execução Local e Build

```bash
npm install
npm run dev
```

Para gerar o pacote de produção (`dist/`), incluindo Service Worker (`sw.js`) e `manifest.json`:

```bash
npm run build
npm run preview
```

## Publicação no GitHub Pages (Subdiretório)

O projeto já está configurado com `base: './'` no `vite.config.ts`, caminhos relativos (`./`) para ícones e manifest, e roteamento via `HashRouter`.

1. Crie um repositório no GitHub (por exemplo, `eloy-conecta`) e envie o código para a branch `main`.
2. Execute `npm run build` para gerar a pasta `dist/`.
3. Publique o conteúdo de `dist/` no GitHub Pages usando o pacote `gh-pages` (`npx gh-pages -d dist`) ou um workflow do GitHub Actions apontando o artifact para `./dist`.
4. Acesse `https://seu-usuario.github.io/eloy-conecta/`.

## Instalação como PWA e Teste Offline

- **Android (Chrome):** Acesse a URL publicada em HTTPS, toque em **Instalar Aplicativo** dentro do app ou no menu do navegador em **Instalar aplicativo / Adicionar à tela inicial**.
- **Windows (Chrome / Edge):** Clique no botão **Instalar Aplicativo** ou no ícone de instalação na barra de endereços.
- **Teste offline real:** Após abrir o app online e confirmar na seção **Disponibilidade offline** que o Service Worker está ativo e os arquivos estão em cache, desligue o Wi-Fi/dados móveis (ou ative *Offline* no DevTools), feche/reabra ou recarregue a página e navegue por todas as telas.
