# Checklist de Deploy - Cavalcafé E-commerce

## ✅ Configuração do Ambiente
- [ ] Configurar servidor com Node.js 18.x+ e NPM 9.x+
- [ ] Instalar e configurar MongoDB 6.0+ (local ou Atlas)
- [ ] Configurar domínio com certificado SSL (recomendado Let's Encrypt)
- [ ] Configurar servidor web (Nginx/Apache)
- [ ] Configurar serviço de e-mail para notificações

## ✅ Segurança
- [ ] Configurar firewall (UFW/iptables)
- [ ] Atualizar todas as dependências (`npm audit fix`)
- [ ] Configurar HTTPS obrigatório
- [ ] Implementar rate limiting no Nginx/Apache
- [ ] Configurar políticas de CORS adequadas
- [ ] Validar todas as entradas de usuário no backend
- [ ] Implementar proteção contra XSS e CSRF
- [ ] Configurar headers de segurança (CSP, HSTS, etc.)

## ✅ Banco de Dados
- [ ] Criar backup do banco de dados existente (se houver)
- [ ] Configurar usuário com privilégios mínimos necessários
- [ ] Habilitar autenticação no MongoDB
- [ ] Configurar backup automático
- [ ] Configurar réplicas para alta disponibilidade (opcional, recomendado para produção)

## ✅ Backend (Node.js/Express)
- [ ] Configurar variáveis de ambiente (`.env`)
- [ ] Testar conexão com o banco de dados
- [ ] Verificar rotas de API
- [ ] Testar autenticação/autorização
- [ ] Configurar logs adequados
- [ ] Configurar monitoramento (opcional)
- [ ] Testar envio de e-mails

## ✅ Frontend (React/Vite)
- [ ] Executar build de produção (`npm run build`)
- [ ] Testar em diferentes navegadores
- [ ] Verificar responsividade
- [ ] Testar funcionalidades principais
- [ ] Validar formulários
- [ ] Testar fluxos de autenticação
- [ ] Verificar carregamento de recursos estáticos

## ✅ Deploy
- [ ] Configurar PM2 para gerenciamento de processos
- [ ] Configurar Nginx/Apache como proxy reverso
- [ ] Configurar redirecionamento HTTP → HTTPS
- [ ] Configurar cache para recursos estáticos
- [ ] Configurar compressão GZIP/Brotli
- [ ] Testar URL do site em ferramentas de análise (PageSpeed, GTmetrix)

## ✅ Pós-Deploy
- [ ] Verificar logs de erro
- [ ] Testar todas as funcionalidades
- [ ] Configurar monitoramento de erros (Sentry, LogRocket, etc.)
- [ ] Configurar alertas (erros, uso de recursos, etc.)
- [ ] Documentar configuração do ambiente

## ✅ Backup e Recuperação
- [ ] Configurar backup automático do banco de dados
- [ ] Testar procedimento de restauração
- [ ] Documentar procedimento de recuperação de desastres

## ✅ Monitoramento e Manutenção
- [ ] Configurar monitoramento de desempenho
- [ ] Configurar alertas para problemas críticos
- [ ] Agendar manutenção regular
- [ ] Monitorar logs de acesso e erro

## ✅ Documentação
- [ ] Atualizar README.md com instruções de instalação
- [ ] Documentar arquitetura do sistema
- [ ] Documentar procedimentos comuns de manutenção
- [ ] Criar guia de solução de problemas

## ✅ Testes Finais
- [ ] Teste de carga (opcional, recomendado para produção)
- [ ] Teste de segurança (OWASP ZAP, etc.)
- [ ] Teste de usabilidade
- [ ] Verificar SEO básico

## ✅ Lançamento
- [ ] Comunicar lançamento para as partes interessadas
- [ ] Planejar horário de menor tráfego para o deploy
- [ ] Ter um plano de rollback em caso de problemas
- [ ] Monitorar a aplicação após o lançamento

## ✅ Pós-Lançamento
- [ ] Coletar feedback dos usuários
- [ ] Monitorar métricas de desempenho
- [ ] Revisar logs em busca de erros
- [ ] Planejar próximas melhorias
