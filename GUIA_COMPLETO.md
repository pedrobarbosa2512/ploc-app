# 📚 GUIA COMPLETO - PLOC (REI DA PIPOCA APP)
## 🆕 VERSÃO 2.6 - Atualizado em 01/10/2025

## 🔐 AUTENTICAÇÃO E SEGURANÇA

### **Como funciona o Login:**

1. **Sistema de Autenticação:**
   - Usa **Convex Auth** (sistema profissional e seguro)
   - Senhas são **criptografadas automaticamente**
   - Você NÃO precisa se preocupar com segurança
   - Tudo é gerenciado pelo Convex

2. **Criar Usuários:**
   
   **MESTRE (Você):**
   - Primeiro acesso: Crie sua conta no app
   - Escolha: Email e senha
   - Defina seu perfil como "MASTER"
   - Pronto! Você é o dono

   **VENDEDORES:**
   - Você cria pelo dashboard do Mestre
   - Vai em "Vendedores" → "Adicionar Vendedor"
   - Define: Nome, Email, Senha
   - O vendedor usa esse email/senha para entrar

3. **Onde ficam armazenados os logins:**
   - **Convex Database** (nuvem segura)
   - Senhas criptografadas (ninguém vê, nem você)
   - Acesso via: https://dashboard.convex.dev
   - Seus dados estão seguros 24/7

---

## 💾 ARMAZENAMENTO DE DADOS

### **Onde TUDO fica armazenado:**

**CONVEX DATABASE (Nuvem)**
- URL: https://dashboard.convex.dev/d/sensible-ibex-165
- Todos os dados ficam aqui:
  - ✅ Usuários e senhas (criptografadas)
  - ✅ Vendas diárias
  - ✅ Estoque
  - ✅ Consumo de insumos
  - ✅ Histórico completo
  - ✅ Configurações

### **Segurança dos Dados:**

1. **Backup Automático:**
   - Convex faz backup automático
   - Seus dados NUNCA se perdem
   - Recuperação instantânea

2. **Acesso Controlado:**
   - Cada usuário vê apenas o que pode
   - MESTRE: Vê tudo
   - VENDEDOR: Vê apenas suas vendas

3. **Sincronização:**
   - Funciona offline
   - Sincroniza quando voltar online
   - Automático e transparente

---

## 📊 O QUE CADA UM VÊ

### **👑 MESTRE (Você):**

**Dashboard:**
- 📊 Relatórios completos
- 👥 Gerenciar vendedores
- 📦 Estoque avançado com:
  - ⏱️ Duração de cada item
  - 📋 Histórico de consumo
  - 🛒 Lista de compras automática
- 💰 Lucro real (vendas - custos)
- 📈 Gráficos e análises

**Pode fazer:**
- ✅ Ver TUDO
- ✅ Adicionar/remover vendedores
- ✅ Gerenciar estoque
- ✅ Ver custos e lucros
- ✅ Exportar relatórios

---

### **👤 VENDEDOR:**

**Dashboard com 6 Abas:**
1. 💰 **Vendas Manual** - Caixa tradicional
2. ⚡ **Vendas Rápidas** - Contagem automática (NOVO v2.5!)
3. 📝 **Contagem** - Bloco de notas temporário (NOVO v2.5!)
4. 📦 **Estoque** - Registrar consumo de insumos
5. 📋 **Histórico** - Ver registros anteriores
6. 👤 **Perfil** - Dados pessoais e foto

**NÃO pode ver:**
- ❌ Lucros e custos
- ❌ Vendas de outros vendedores
- ❌ Relatórios financeiros
- ❌ Gerenciar outros usuários

**Histórico mostra:**
- ✅ Suas vendas registradas
- ✅ Seu consumo de estoque
- ✅ Data e hora de cada registro
- ✅ Comprovante para você e para o mestre

---

## 🆕 NOVIDADES VERSÃO 2.5

### **⚡ VENDAS RÁPIDAS (Sistema de Contagem Automática)**

**Como funciona:**
Este modo permite registrar vendas de forma **super rápida** usando contagem de caixinhas.

**Passo a passo:**

1. **Selecionar Período:**
   - ☀️ Manhã
   - 🌅 Tarde
   - 🌞 Dia Todo

2. **Para cada produto:**
   ```
   Tinha: [Digite quantas caixinhas tinha]
   Sobraram: [Digite quantas sobraram]
   ➡️ Vendeu: [Sistema calcula automaticamente!] ✅
   ```

3. **6 Produtos disponíveis:**
   - 🍿 Pipoca P, M, G
   - 🥔 Batata P, M, G

4. **Controle Financeiro COMPLETO:**

   **💵 DINHEIRO:**
   - Troco Inicial: R$ [quanto levou de troco]
   - Dinheiro Final: R$ [quanto tinha no fim]
   - ➡️ **Vendido em Dinheiro:** [Sistema calcula: Final - Inicial] ✅

   **💳 MAQUININHA:**
   - Valor Total: R$ [valor que passou na máquina]

   **📊 RESUMO AUTOMÁTICO:**
   - 💵 Dinheiro: R$ [calculado]
   - 💳 Maquininha: R$ [digitado]
   - 🏆 **TOTAL:** R$ [Dinheiro + Maquininha] ✅

**Exemplo prático:**
```
Pipoca P: Tinha 50 → Sobraram 10 = Vendeu 40 ✅
Dinheiro: R$ 500 (final) - R$ 100 (inicial) = R$ 400 ✅
Maquininha: R$ 200
TOTAL: R$ 600 ✅
```

---

### **📝 CONTAGEM (Bloco de Notas Temporário)**

**Para que serve:**
Uma ferramenta auxiliar para **anotar** as quantidades contadas sem registrar a venda ainda.

**Como usar:**

1. **Durante o trabalho:**
   - Abre a aba "Contagem"
   - Seleciona o período (Manhã/Tarde/Dia Todo)
   - Vai contando e digitando:
     - Pipoca P: 55
     - Pipoca M: 30
     - Pipoca G: 20
     - Batata P: 40
     - Batata M: 25
     - Batata G: 15
   - Clica em "💾 Salvar Contagem"

2. **Fica guardado:**
   - A contagem fica salva no celular
   - Pode fechar o app
   - Pode abrir depois
   - Pode consultar quando quiser

3. **Usar na venda:**
   - Quando for registrar a venda
   - Abre a aba "Vendas Rápidas"
   - Na contagem salva, clica em "✅ Usar na Venda Rápida"
   - **MÁGICA:** Os números vão automaticamente para o campo "Tinha"!
   - Aí você só digita quanto sobrou
   - Sistema calcula tudo sozinho ✨

4. **Limpar:**
   - Pode apagar a contagem quando quiser
   - Clica em "🗑️ Apagar"

**Fluxo completo (recomendado):**
```
1. Início do dia → Aba "Contagem"
   - Conta: 55 Pipoca P, 30 Pipoca M, etc.
   - Salva

2. Durante o dia → Trabalha normalmente

3. Fim do dia → Aba "Vendas Rápidas"
   - Clica "Usar Contagem Salva"
   - Números aparecem automaticamente no "Tinha" ✨
   - Digita quanto sobrou
   - Sistema calcula vendas ✅
   - Preenche dinheiro e maquininha
   - Salva venda!
```

---

### **💰 VENDAS MANUAL (Modo Tradicional)**

**Ainda funciona igual:**
- Caixa Inicial e Final
- Quantidade vendida de cada produto
- Sistema calcula total
- Modo original mantido para compatibilidade

**Quando usar:**
- Se preferir o modo antigo
- Para vendas detalhadas
- Quando não usar contagem de caixinhas

---

## 🔑 GERENCIAR SENHAS

### **Como criar vendedores:**

1. **Login como MESTRE**
2. **Vá em "Vendedores"**
3. **Clique em "Adicionar Vendedor"**
4. **Preencha:**
   - Nome: João Silva
   - Email: joao@email.com
   - Senha: senha123 (você define)
5. **Salvar**

### **O vendedor entra assim:**
- Email: joao@email.com
- Senha: senha123

### **Trocar senha:**
- Atualmente: Precisa criar novo usuário
- Futuramente: Posso adicionar "Trocar senha"

---

## 📱 COMO USAR NO CELULAR

### **Instalar o App:**

**Android:**
1. Abra o site no Chrome
2. Menu (⋮) → "Instalar app"
3. Ícone aparece na tela inicial
4. Funciona como app nativo

**iPhone:**
1. Abra o site no Safari
2. Compartilhar (↑) → "Adicionar à Tela de Início"
3. Ícone aparece na tela inicial
4. Funciona como app nativo

### **Usar Offline:**
- ✅ Registra vendas sem internet
- ✅ Registra consumo sem internet
- ✅ Sincroniza quando voltar online
- ✅ Tudo automático

---

## 🗄️ ESTRUTURA DO BANCO DE DADOS

### **Tabelas principais:**

1. **users** - Usuários do sistema
2. **userProfiles** - Perfis (MASTER/SELLER)
3. **dailySales** - Vendas diárias
4. **productSales** - Vendas por produto
5. **inventory** - Estoque atual
6. **dailyConsumption** - Consumo diário
7. **productPrices** - Preços dos produtos

### **Acessar o banco:**
- URL: https://dashboard.convex.dev/d/sensible-ibex-165
- Login: Sua conta Convex
- Pode ver/editar tudo manualmente

---

## 🔒 SEGURANÇA E PRIVACIDADE

### **Seus dados estão seguros porque:**

1. **Criptografia:**
   - Senhas criptografadas
   - Conexão HTTPS
   - Dados protegidos

2. **Convex é confiável:**
   - Empresa profissional
   - Usado por milhares de apps
   - Infraestrutura robusta

3. **Controle de acesso:**
   - Cada usuário vê apenas o que deve
   - Permissões bem definidas
   - Logs de tudo

---

## 📞 SUPORTE

### **Se tiver problemas:**

1. **Esqueceu senha:**
   - Atualmente: Crie novo usuário
   - Ou: Acesse dashboard Convex e edite

2. **Dados não aparecem:**
   - Verifique conexão internet
   - Aguarde sincronização
   - Recarregue a página

3. **App não funciona:**
   - Limpe cache do navegador
   - Reinstale o PWA
   - Verifique se está atualizado

---

## 🔧 CORREÇÕES E MELHORIAS v2.5

### **✅ Correções Implementadas:**

1. **Data dos Insumos:**
   - ❌ **Antes:** Mostrava 1 dia de atraso
   - ✅ **Agora:** Data e hora corretas usando horário local

2. **Timestamp Correto:**
   - Todos os registros salvam com data/hora precisa
   - Não há mais diferença de fuso horário

3. **Interface Responsiva:**
   - Campos de data otimizados para mobile
   - Melhor visualização em iPhone e Android

### **🆕 Novas Funcionalidades:**

1. **Sistema de Versão:**
   - Badge "v2.5" visível no canto inferior direito
   - Fácil verificar se app está atualizado
   - Atualiza automaticamente quando fizer deploy

2. **Três Modos de Venda:**
   - 💰 Manual (tradicional)
   - ⚡ Rápidas (contagem automática)
   - 📝 Contagem (bloco de notas)

3. **Cálculos Automáticos:**
   - Vendeu = Tinha - Sobrou
   - Dinheiro = Final - Inicial
   - Total = Dinheiro + Maquininha

---

## 🎯 RESUMO RÁPIDO

**ONDE ESTÁ TUDO:**
- 💾 Dados: Convex Database (nuvem)
- 🔐 Senhas: Criptografadas no Convex
- 🌐 App: Netlify (após deploy)
- 📱 Celular: PWA instalado

**QUEM VÊ O QUÊ:**
- 👑 MESTRE: Tudo
- 👤 VENDEDOR: Apenas suas vendas e consumo

**COMO FUNCIONA:**
- ✅ Funciona offline
- ✅ Sincroniza automático
- ✅ Seguro e confiável
- ✅ Backup automático

**NOVIDADES v2.5:**
- ⚡ Vendas Rápidas (contagem automática)
- 📝 Contagem (bloco de notas)
- 💳 Controle de maquininha
- 📅 Período (manhã/tarde/dia)
- 🔢 Cálculos automáticos
- 🐛 Correção de datas

---

## 📱 COMO USAR AS NOVAS FUNCIONALIDADES

### **Cenário 1: Vendedor Organizado** (Recomendado)

**Manhã:**
```
1. Abre app → Aba "Contagem"
2. Seleciona "☀️ Manhã"
3. Conta as caixinhas:
   - Pipoca P: 55
   - Pipoca M: 30
   - Pipoca G: 20
   - Batata P: 40
   - Batata M: 25
   - Batata G: 15
4. Clica "💾 Salvar Contagem"
5. Fecha app e vai trabalhar
```

**Fim do Dia:**
```
1. Abre app → Aba "Vendas Rápidas"
2. Ve a contagem salva embaixo
3. Clica "✅ Usar na Venda Rápida"
4. MÁGICA: Números aparecem no "Tinha" ✨
5. Digita quanto sobrou de cada:
   - Pipoca P: Sobrou 10
   - Pipoca M: Sobrou 5
   - etc...
6. Sistema mostra:
   - Vendeu 45 Pipoca P ✅
   - Vendeu 25 Pipoca M ✅
7. Preenche financeiro:
   - Troco Inicial: R$ 100
   - Dinheiro Final: R$ 600
   - Vendeu em Dinheiro: R$ 500 ✅ (automático)
   - Maquininha: R$ 300
   - TOTAL: R$ 800 ✅ (automático)
8. Clica "💾 SALVAR VENDAS"
9. Pronto! ✅
```

### **Cenário 2: Vendedor Rápido**

```
1. Fim do dia → Abre "Vendas Rápidas"
2. Digita direto:
   - Tinha 50, Sobrou 10
3. Sistema calcula: Vendeu 40 ✅
4. Preenche dinheiro e maquininha
5. Salva!
```

### **Cenário 3: Vendedor Tradicional**

```
1. Usa "Vendas Manual" (modo antigo)
2. Funciona igual sempre funcionou
3. Sem mudanças
```

---

## 🚀 DEPLOY E ATUALIZAÇÃO

### **Como fazer deploy da v2.5:**

1. **Build (já foi feito):**
   ```bash
   npm run build
   ```

2. **Deploy no Netlify:**
   ```bash
   git add .
   git commit -m "v2.5: Vendas Rápidas + Contagem"
   git push
   ```
   OU arraste a pasta `dist` no Netlify manualmente

3. **Verificar atualização:**
   - Abra o app no celular
   - Olhe o badge no canto inferior direito
   - Deve aparecer "v2.5"
   - Se aparecer versão antiga, limpe cache do navegador

### **Atualizar versão (para próximas mudanças):**

1. Abra `src/version.ts`
2. Mude o número:
   ```typescript
   export const APP_VERSION = "2.6"; // Aumenta
   export const LAST_UPDATE = "DD/MM/YYYY - HH:MM";
   ```
3. Faça build e deploy
4. Badge atualiza automaticamente

---

## 🆘 SOLUÇÃO DE PROBLEMAS v2.5

### **"Vendas Rápidas não aparece"**
- Limpe cache do navegador
- Reinstale o PWA
- Verifique se está na v2.5 (badge no canto)

### **"Contagem não salva"**
- Verifique se clicou em "💾 Salvar Contagem"
- Contagem fica no localStorage do celular
- Se limpar dados do navegador, perde a contagem

### **"Botão 'Usar na Venda' não funciona"**
- Precisa ter uma contagem salva primeiro
- Abre "Contagem" → Salva → Abre "Vendas Rápidas"
- Botão só aparece se tiver contagem salva

### **"Cálculos errados"**
- Sistema sempre usa: Vendeu = Tinha - Sobrou
- Se sobrou mais que tinha, vendeu = 0
- Verifique os números digitados

### **"Data ainda errada"**
- v2.5 corrigiu isso
- Se ainda estiver errado, force atualização:
  - Limpe cache
  - Reinstale PWA
  - Verifique badge "v2.5"

---

## 📊 ESTRUTURA DE DADOS v2.5

### **Novas tabelas/campos:**

**quickSales** (vendas rápidas):
- Período (morning/afternoon/fullday)
- Produtos com: had, left, sold
- Financeiro: cash, card, total

**localStorage** (no celular):
- `counting-pad`: Contagem temporária
  - Salva período e quantidades
  - Não vai pro servidor
  - Só para ajudar vendedor

---

## 🎯 RESUMO PARA QUANDO VOLTAR A MEXER

**ARQUIVOS IMPORTANTES:**

1. **`src/version.ts`** - Número da versão (mude aqui!)
2. **`src/components/QuickSales.tsx`** - Vendas Rápidas
3. **`src/components/CountingPad.tsx`** - Contagem
4. **`src/components/SellerDashboard.tsx`** - Integração das abas
5. **`convex/sales.ts`** - Backend (mutation registerQuickSale)
6. **`GUIA_COMPLETO.md`** - Este guia! ✨

**O QUE FUNCIONA:**
- ✅ 3 modos de venda (Manual, Rápidas, Contagem)
- ✅ Cálculos automáticos
- ✅ Integração Contagem → Vendas Rápidas
- ✅ Controle financeiro completo (dinheiro + maquininha)
- ✅ Período (manhã/tarde/dia)
- ✅ Data e hora corretas
- ✅ Badge de versão funcionando

**PRÓXIMAS MELHORIAS POSSÍVEIS:**
- [ ] Relatórios de vendas rápidas
- [ ] Histórico de contagens
- [ ] Exportar dados
- [ ] Notificações push
- [ ] Modo escuro persistente

---

**Versão 2.5 está completa e funcionando! 🍿✨👑**

---

## 🆕 NOVIDADES VERSÃO 2.6

### **📦 UNIDADES PERSONALIZADAS**

**Problema resolvido:**
Antes era difícil trabalhar com alguns produtos. Exemplo: Essência de 960ml - tinha que anotar "4800ml" quando na verdade são 5 garrafas.

**Solução v2.6:**
Agora você pode configurar unidades personalizadas!

**Como funciona:**

1. **Mestre configura o item:**
   ```
   Essência:
   - Tipo: Unidade Personalizada
   - Nome da unidade: Garrafa
   - Cada garrafa tem: 960 ml
   - Estoque: 5 garrafas
   ```

2. **Sistema converte automaticamente:**
   ```
   Mostra: 5 garrafas
   Calcula internamente: 4.800 ml
   ```

3. **Vendedor trabalha fácil:**
   ```
   Usei hoje: 2 garrafas ✅
   (Não precisa calcular 1.920ml!)
   ```

**Exemplos práticos:**

```
ESSÊNCIA:
- Unidade: Garrafa
- Cada garrafa: 960ml
- Trabalha com: garrafas
- Conversão automática

MILHO:
- Unidade: Saco
- Cada saco: 25kg
- Trabalha com: sacos
- Conversão automática

EMBALAGENS:
- Unidade: Pacote
- Cada pacote: 100 unidades
- Trabalha com: pacotes
- Conversão automática

SAL (exemplo simples):
- Unidade: kg
- Trabalha direto em kg
- Sem conversão (modo tradicional)
```

**Como configurar (Mestre):**

1. **Acessa:** Estoque → Estoque Atual
2. **Clica:** Botão "✏️ Editar" no item
3. **Escolhe:**
   - ( ) Unidade Simples (tradicional)
   - (•) Unidade Personalizada ← NOVA!
4. **Preenche:**
   - Nome da unidade: "Garrafa"
   - Cada unidade tem: 960 ml
   - Quantidade atual: 5 garrafas
5. **Salva:** Sistema converte tudo automaticamente

**Vantagens:**

✅ Mais fácil de contar (5 garrafas vs 4.800ml)
✅ Menos erros de cálculo
✅ Vendedor trabalha com unidades reais
✅ Mestre vê conversão automática
✅ Flexível para qualquer tipo de produto

---

### **🔄 DESCONTO AUTOMÁTICO DE ESTOQUE**

**Problema resolvido:**
Antes, quando vendedor registrava consumo, o estoque do mestre NÃO atualizava automaticamente.

**Solução v2.6:**
Agora o sistema desconta AUTOMATICAMENTE do estoque do mestre!

**Como funciona:**

**ANTES (v2.5):**
```
1. Vendedor registra: "Usei 5kg de milho"
2. Fica no histórico ✅
3. Estoque do mestre: 50kg (AINDA!) ❌
4. Mestre tinha que descontar manualmente
```

**AGORA (v2.6):**
```
1. Vendedor registra: "Usei 5kg de milho"
   ↓
2. Sistema AUTOMATICAMENTE:
   - Salva no histórico ✅
   - Desconta do estoque do mestre ✅
   - Atualiza quantidade disponível ✅
   ↓
3. Estoque do mestre: 45kg (automático!) ✅
4. Mestre não precisa fazer NADA! ✨
```

**Exemplo completo:**

```
SEGUNDA-FEIRA (início):
- Mestre tem: 50kg milho

DURANTE O DIA:
- João (vendedor) usa: 5kg
  → Estoque mestre: 50kg → 45kg ✅ (automático)
  
- Maria (vendedora) usa: 3kg
  → Estoque mestre: 45kg → 42kg ✅ (automático)

FIM DO DIA:
- Mestre vê: 42kg milho
- Consumo registrado:
  * João: 5kg
  * Maria: 3kg
  * Total: 8kg
- Estoque atualizado automaticamente! ✅
```

**Vantagens:**

✅ Estoque sempre atualizado em tempo real
✅ Mestre não precisa fazer nada manual
✅ Histórico sincronizado com estoque
✅ Alertas de estoque baixo corretos
✅ Planejamento de compra preciso
✅ Menos trabalho para o mestre

---

## 🔧 MELHORIAS v2.6

### **✅ O que mudou:**

1. **Sistema de Unidades:**
   - Agora suporta unidades personalizadas
   - Conversão automática entre unidades
   - Interface adaptada (mostra unidade escolhida)

2. **Desconto Automático:**
   - Vendedor registra consumo → estoque mestre atualiza
   - Sincronização em tempo real
   - Sem trabalho manual

3. **Interface Melhorada:**
   - Botão "Editar" em cada item do estoque
   - Modal completo de edição
   - Visualização clara de conversões
   - Modo escuro otimizado

---

## 📱 COMO USAR (v2.6)

### **Cenário 1: Configurar Essência (Mestre)**

```
1. Estoque → Estoque Atual
2. Encontra "Essência"
3. Clica "✏️ Editar"
4. Seleciona "Unidade Personalizada"
5. Preenche:
   - Nome: Garrafa
   - Cada garrafa: 960 ml
   - Estoque: 5 garrafas
   - Mínimo: 2 garrafas
   - Custo: R$ 25,00 por garrafa
6. Salva ✅

Agora mostra:
"Essência: 5 Garrafas (4.800ml)"
```

### **Cenário 2: Vendedor Usa Essência**

```
1. Aba "Estoque"
2. Vê: "Essência: 5 Garrafas disponíveis"
3. Digita: "Usei 2 garrafas"
4. Salva

Sistema faz AUTOMATICAMENTE:
✅ Registra consumo
✅ Desconta do estoque do mestre (5 → 3)
✅ Atualiza disponível
✅ Mostra alerta se estoque baixo
```

### **Cenário 3: Mestre Verifica Estoque**

```
1. Abre estoque
2. Vê automaticamente:
   - Essência: 3 garrafas (2.880ml)
   - ⚠️ Estoque baixo! (mínimo é 2)
   
3. Histórico mostra:
   - João usou 2 garrafas hoje
   - Sistema já descontou ✅
```

---

## 🎯 RESUMO v2.6

**ANTES:**
- Trabalhava só com kg, L, ml, unidades
- Difícil contar algumas coisas
- Estoque mestre não atualizava sozinho
- Muito trabalho manual

**AGORA:**
- Unidades personalizadas (garrafas, sacos, pacotes)
- Fácil de contar
- Estoque atualiza automaticamente
- Sistema faz tudo sozinho! ✨

**NOVIDADES:**
- 📦 Unidades personalizadas configuráveis
- 🔄 Desconto automático de estoque
- ✏️ Editor completo de itens
- 🎨 Interface melhorada
- 🌙 Modo escuro otimizado

---

## 🆘 SOLUÇÃO DE PROBLEMAS v2.6

### **"Não aparece opção de unidade personalizada"**
- Atualização não chegou ainda
- Limpe cache do navegador
- Verifique badge: deve mostrar "v2.6"

### **"Estoque não desconta automaticamente"**
- Funciona APENAS para vendedores
- Mestre que usa não desconta do próprio estoque
- Verifique se vendedor está vinculado ao mestre correto

### **"Conversão está errada"**
- Verifique a configuração do item
- Edite o item e confira "Cada unidade tem"
- Exemplo: 1 garrafa = 960ml (não 960L!)

### **"Quero voltar para unidade simples"**
- Edita o item
- Seleciona "Unidade Simples"
- Salva
- Pronto! Volta ao modo tradicional

---

**ARQUIVOS IMPORTANTES v2.6:**

1. **`src/version.ts`** - Versão 2.6
2. **`src/components/EditInventoryItemModal.tsx`** - Editor de itens (NOVO!)
3. **`src/components/InventoryManager.tsx`** - Estoque do mestre (atualizado)
4. **`src/components/SellerInventory.tsx`** - Estoque do vendedor (atualizado)
5. **`convex/schema.ts`** - Schema com novos campos
6. **`convex/inventory.ts`** - Backend com desconto automático

---

**Versão 2.6 completa! Sistema de unidades personalizadas + desconto automático funcionando! 🍿✨👑**
