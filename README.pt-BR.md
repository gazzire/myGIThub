# myGIThub

[![Read in English](https://img.shields.io/badge/Read_in-English-2ea44f)](README.md)

Sua biblioteca do GitHub em visual de livros.

<p align="center">
  <a href="https://gazzire.github.io/myGIThub/">
    <img src="https://img.shields.io/badge/ABRIR_MINHA_BIBLIOTECA-e50914?style=for-the-badge" alt="Abrir minha biblioteca" width="460">
  </a>
</p>

Cada pessoa entra com o nome de usuário do GitHub dela, sem senha e sem chave, e vê os repositórios públicos dela como livros numa estante escura, com destaque, fileiras e capas coloridas. Dá para buscar, salvar favoritos no próprio aparelho e abrir cada livro no GitHub.

## Como usar

1. Abra a página do aplicativo.
2. Digite seu nome de usuário do GitHub.
3. Toque em Entrar na minha biblioteca.
4. Toque num livro para ver a ficha, favoritar ou abrir no GitHub.

Nas próximas vezes, neste aparelho, a biblioteca abre sozinha. Para mudar, toque em Trocar de usuário. O site abre em inglês e tem um botão para português.

Os favoritos ficam salvos no aparelho de cada pessoa, separados por nome de usuário. Nada é enviado para servidor nosso: a leitura é feita direto na parte pública do GitHub.

Se o nome não tiver repositório público, a página avisa qual nome foi usado e continua na entrada.

Sem internet, ou quando o GitHub pede pausa, o aviso aparece no idioma escolhido.

No celular, a busca fica numa linha própria, na largura da tela.

A ficha do livro rola quando não cabe na tela.

No celular, o nome na capa é menor para não quebrar no meio.

## Arquivos

- `index.html`: a página.
- `estilo.css`: o visual escuro de estante de livros.
- `aplicativo.js`: entrada pelo usuário, leitura dos repositórios, favoritos, busca, ficha e idiomas.

## Testes

```
node --test test_entrada.mjs test_idioma.mjs
python -m unittest test_estilo
```

## Licença

MIT. Veja [LICENSE](LICENSE).
