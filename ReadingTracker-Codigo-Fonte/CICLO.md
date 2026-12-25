# Reading Tracker 0.2.0 · RFB e ANPD

## Abrir a versão local no Windows

1. Extraia ReadingTracker-Local-0.2.0.zip. Com Node.js instalado, abra Iniciar.cmd e mantenha a janela aberta. O servidor só atende em 127.0.0.1 na porta 8080.
2. No modo de desenvolvimento de plugins do RemNote, use http://localhost:8080. Se o servidor não responder por esse endereço, use http://127.0.0.1:8080. O pacote de publicação é separado e não é necessário para este teste.
3. Use a mesma base de conhecimento do Reading Tracker. Faça uma exportação em Ajustes antes do primeiro teste. Evite manter duas versões gravando ao mesmo tempo.
4. Abra Reading Tracker → Ciclo 50h → Ativar ciclo de 50h. A primeira ativação adiciona os dois concursos, sem trocar o modo normal ou remover cadastros. O ponto de partida é o dia da semana A correspondente a hoje.
5. Feche a janela do servidor para parar o teste local. Isso não publica nem atualiza a versão da loja.

## Usar o plano

- **Hoje** mostra os minutos e o ponto de retomada. Clique na disciplina para registrar o PDF, as páginas, os resultados do TEC e os cartões. Registre apenas o tempo desta sessão. A aba usa um diário próprio, independente do cronômetro geral. As entradas não criam cartões nem alteram a fila do RemNote.
- Use Revisões para filtrar suas tags. Priorize graduados difíceis e depois erros recentes. Reserve até 30 minutos nos dias úteis e 45 no fim de semana dentro da carga total. Marque a revisão no segundo dia. O aviso de 24h usa o próximo dia do calendário local.
- Encerre o dia para avançar. Se interromper um bloco, ele continua aberto. Ao avançar com pendências, os minutos não realizados não são realocados. Em caso de atraso, o limite do dia real prevalece sobre a duração do bloco.
- **Ciclo** exibe 14 dias. Na fase inicial são 46h para a RFB, incluindo matérias comuns, e 4h exclusivas para a ANPD. A partir de março as exclusivas mudam para a Receita. Depois de 21/03 o foco passa à ANPD. Datas de referência fixas dos editais enviados, 21/03 e 18/04 de 2027.
- **Editais** apresenta os tópicos resumidos. Os subitens são referências numéricas para conferir no PDF oficial. Ajuste as classificações conforme seu material. A significa material completo, B falta revisão, C reativação, D parcial, E novo e ? a avaliar. Marcar referências não muda a classificação. A cobertura mede material A, não chance de aprovação. Na ANPD os valores de 10 e 14 são estimativas por disciplina para distribuir os blocos de 50 e 70 itens.
- **Concursos → Editar edital** permite vincular as aulas reais. Use a mesma aula nos dois editais quando aplicável. Só ative o modo pós-edital se quiser filtrar as recomendações gerais pelas aulas vinculadas. O catálogo do ciclo é fixo e não acompanha renomeações ou alterações de pesos nos cadastros gerais.
- **Evolução** mostra o histórico e o saldo líquido dos itens marcados como Cebraspe. Para corrigir o registro mais recente use Desfazer e registre novamente antes de encerrar o dia.
- O ciclo usa o armazenamento sincronizado e o backup do plugin. Confira se os registros permanecem após reabrir o painel, antes de iniciar o uso regular.

## Referências

[Receita Federal, Auditor-Fiscal](https://conhecimento.fgv.br/sites/default/files/concursos/rfb_concuro_edital_2026_minuta_rev_mw_17_12_26-1-1_0.pdf#page=39) · [ANPD, Cargo 1](https://cdn.cebraspe.org.br/concursos/ANPD_26/arquivos/377D9A2E4AD60C674546E6DD5AA50A1989AFE4FCADDB7868CEB38F4B39233F02.pdf#page=52)
