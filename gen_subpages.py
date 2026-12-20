#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Gera as páginas de SEO (Dualogic, I-MOTION, Automatizado, DSG, CVT)
a partir de um layout compartilhado (mesmo header/footer/sprite do index.html)."""
import re, json

import os
BUILD = os.path.dirname(os.path.abspath(__file__))
import sys
sys.path.insert(0, BUILD)
from conteudo_seo import EXTRA

with open(f"{BUILD}/index.html", encoding="utf-8") as f:
    idx = f.read()

# Extrai o sprite SVG (mesmo bloco usado no index.html)
sprite = re.search(r'<svg style="display:none" aria-hidden="true"><defs>.*?</defs></svg>', idx, re.S).group(0)

WA = "5544998034786"

def wa(msg):
    from urllib.parse import quote
    return f"https://wa.me/{WA}?text={quote(msg)}"

HEADER_TMPL = """<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="/#inicio" aria-label="DT28 Câmbios Automáticos — início">
      <span class="logo-anim" role="img" aria-label="DT28 Câmbios Automáticos"><img src="/img/logo-base.webp" alt="" width="1100" height="272"><img class="logo-lever" src="/img/logo-alavanca.webp" alt="" width="1100" height="272"><i class="led led-p"></i><i class="led led-r"></i><i class="led led-n"></i><i class="led led-d"></i></span>
    </a>
    <nav class="main-nav" aria-label="Principal">
      <a href="/#servicos">Serviços</a>
      <a href="/#transmissoes">Transmissões</a>
      <a href="/#sintomas">Sintomas</a>
      <a href="/#avaliacoes">Avaliações</a>
      <a href="/#regiao">Contato</a>
    </nav>
    <div class="header-actions">
      <div class="header-social">
        <a class="social-btn" href="https://www.instagram.com/dt28_cambioautomaticos/" aria-label="Instagram da DT28" target="_blank" rel="noopener"><svg class="icon-sm icon" aria-hidden="true"><use href="#i-instagram"/></svg></a>
        <a class="social-btn" href="https://www.facebook.com/104496185844160" aria-label="Facebook da DT28" target="_blank" rel="noopener"><svg class="icon-sm icon" aria-hidden="true"><use href="#i-facebook"/></svg></a>
      </div>
      <a class="btn btn-outline" href="/#regiao">Como chegar</a>
      <a class="btn btn-primary" href="{wa_geral}">
        <svg class="icon icon-sm" aria-hidden="true"><use href="#i-whatsapp"/></svg> WhatsApp
      </a>
      <button class="menu-btn" data-menu-open aria-label="Abrir menu">
        <svg class="icon" aria-hidden="true"><use href="#i-menu"/></svg>
      </button>
    </div>
  </div>
</header>

<div class="mobile-nav" data-mobile-nav>
  <div class="mobile-nav-top">
    <span class="brand"><span class="logo-anim" role="img" aria-label="DT28 Câmbios Automáticos"><img src="/img/logo-base.webp" alt="" width="1100" height="272"><img class="logo-lever" src="/img/logo-alavanca.webp" alt="" width="1100" height="272"><i class="led led-p"></i><i class="led led-r"></i><i class="led led-n"></i><i class="led led-d"></i></span></span>
    <button class="menu-btn" data-menu-close aria-label="Fechar menu">
      <svg class="icon" aria-hidden="true"><use href="#i-close"/></svg>
    </button>
  </div>
  <nav aria-label="Menu mobile">
    <a href="/#servicos">Serviços</a>
    <a href="/#transmissoes">Transmissões</a>
    <a href="/#sintomas">Sintomas</a>
    <a href="/#avaliacoes">Avaliações</a>
    <a href="/#regiao">Contato</a>
    <a href="/#faq">Dúvidas frequentes</a>
  </nav>
  <div class="social-row" style="margin-top:20px">
    <a class="social-btn" href="https://www.instagram.com/dt28_cambioautomaticos/" aria-label="Instagram da DT28" target="_blank" rel="noopener"><svg class="icon-sm icon" aria-hidden="true"><use href="#i-instagram"/></svg></a>
    <a class="social-btn" href="https://www.facebook.com/104496185844160" aria-label="Facebook da DT28" target="_blank" rel="noopener"><svg class="icon-sm icon" aria-hidden="true"><use href="#i-facebook"/></svg></a>
  </div>
  <a class="btn btn-primary btn-lg btn-block" href="{wa_geral}">
    <svg class="icon" aria-hidden="true"><use href="#i-whatsapp"/></svg> Falar no WhatsApp
  </a>
</div>
"""

FOOTER_TMPL = """<footer class="site-footer">
  <div class="container">
    <div class="footer-top">
      <div>
        <div class="footer-brand"><span class="logo-anim" role="img" aria-label="DT28 Câmbios Automáticos"><img src="/img/logo-base.webp" alt="" width="1100" height="272" loading="lazy"><img class="logo-lever" src="/img/logo-alavanca.webp" alt="" width="1100" height="272" loading="lazy"><i class="led led-p"></i><i class="led led-r"></i><i class="led led-n"></i><i class="led led-d"></i></span></div>
        <p>Especialistas em transmissões automáticas em Sarandi e Maringá · 12 anos de experiência. Atendemos também Paiçandu, Marialva e região. Diagnóstico eletrônico, reparo técnico e garantia por escrito.</p>
        <div class="social-row">
          <a class="social-btn" href="https://www.instagram.com/dt28_cambioautomaticos/" aria-label="Instagram da DT28"><svg class="icon-sm icon" aria-hidden="true"><use href="#i-instagram"/></svg></a>
          <a class="social-btn" href="https://www.facebook.com/104496185844160" aria-label="Facebook da DT28"><svg class="icon-sm icon" aria-hidden="true"><use href="#i-facebook"/></svg></a>
          <a class="social-btn" href="{wa_geral}" aria-label="WhatsApp da DT28"><svg class="icon-sm icon" aria-hidden="true"><use href="#i-whatsapp"/></svg></a>
        </div>
      </div>
      <div class="footer-col">
        <h4>Transmissões</h4>
        <a href="/cambio-dualogic">Câmbio Dualogic</a>
        <a href="/cambio-i-motion">Câmbio I-MOTION</a>
        <a href="/cambio-automatizado">Câmbio Automatizado</a>
        <a href="/cambio-dsg">Câmbio DSG</a>
        <a href="/cambio-cvt">Câmbio CVT</a>
        <a href="/cambio-powershift">Câmbio PowerShift</a>
      </div>
      <div class="footer-col">
        <h4>Serviços e guias</h4>
        <a href="/troca-de-oleo-cambio-automatico">Troca de óleo por diálise</a>
        <a href="/programacao-tcm">Diagnóstico e programação de TCM</a>
        <a href="/sinais-de-problema-no-cambio-automatico">Sinais de problema no câmbio</a>
      </div>
      <div class="footer-col">
        <h4>DT28 Câmbios Automáticos</h4>
        <a href="/#servicos">Serviços</a>
        <a href="/#avaliacoes">Avaliações</a>
        <a href="/#faq">Dúvidas frequentes</a>
        <a href="/#regiao">Endereço e horário</a>
        <a href="tel:+5544998034786">(44) 99803-4786</a>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© <span data-year>2026</span> DT28 Câmbios Automáticos. Todos os direitos reservados.</span>
      <span>CNPJ 47.576.083/0001-25</span>
    </div>
  </div>
</footer>

<a class="wa-float" href="{wa_geral}" aria-label="Falar com especialista no WhatsApp">
  <svg class="icon" aria-hidden="true"><use href="#i-whatsapp"/></svg>
  <span class="wa-text">Falar com especialista</span>
</a>

<script src="/script.js?v=20261030d" defer></script>
</body>
</html>
"""

PAGE_TMPL = """<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-1CT3D4407K"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){{dataLayer.push(arguments);}}
  gtag('js', new Date());
  gtag('config', 'G-1CT3D4407K');
</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{description}">
<meta name="theme-color" content="#0a0a0a">
<link rel="canonical" href="{canonical}">
<meta property="og:url" content="{canonical}">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="DT28 Câmbios Automáticos">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
<meta property="og:image" content="https://www.dt28cambioautomaticos.com.br/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css?v=20261030d">
<script type="application/ld+json">{schema}</script>
<script>window.va = window.va || function () {{ (window.vaq = window.vaq || []).push(arguments); }};</script>
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body>
<a class="visually-hidden" href="#conteudo">Pular para o conteúdo</a>
{sprite}
{header}
<main id="conteudo">
  <div class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="/">Início</a><span class="sep">/</span><span class="current">{crumb}</span>
    </nav>
  </div>

  <section class="subpage-hero">
    <div class="container">
      <span class="eyebrow">{eyebrow}</span>
      <h1>{h1}</h1>
      <p class="hero-lead">{lead}</p>
      <div class="hero-trust" style="margin-top:16px">
        <span><svg class="icon-sm icon" aria-hidden="true"><use href="#i-check"/></svg>Pré-diagnóstico gratuito</span>
        <span><svg class="icon-sm icon" aria-hidden="true"><use href="#i-pin"/></svg>Rua Almerinda Silveira Coelho, 545 · Maringá/PR</span>
        <span><svg class="icon-sm icon" aria-hidden="true"><use href="#i-shield"/></svg>Garantia por escrito</span>
      </div>
      <div class="cta-row" style="margin-top:24px">
        <a class="btn btn-primary btn-lg" href="{wa_specific}"><svg class="icon icon-sm" aria-hidden="true"><use href="#i-whatsapp"/></svg> {cta_text}</a>
        <a class="btn btn-outline btn-lg" href="/#servicos">Ver todos os serviços</a>
      </div>
      <div class="subpage-hero-media">
        <img src="{hero_img}" alt="{hero_img_alt}" loading="eager" fetchpriority="high" width="{hero_img_w}" height="{hero_img_h}">
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container subpage-grid">
      <div class="content-block">
        {body}

        <h2>Perguntas frequentes</h2>
        <div class="faq-list">
          {faq_html}
        </div>

        <h2>Veja também</h2>
        <div class="related-row">
          {related_links}
        </div>
      </div>

      <aside class="side-cta">
        <h3>Pré-diagnóstico gratuito</h3>
        <p>Envie o modelo, o ano, o tipo de câmbio (se souber) e o sintoma. Nossa equipe orienta o próximo passo e combina o melhor dia para avaliar o veículo.</p>
        <a class="btn btn-primary btn-block" href="{wa_specific}"><svg class="icon icon-sm" aria-hidden="true"><use href="#i-whatsapp"/></svg> Falar no WhatsApp</a>
        <p style="margin-top:16px;font-size:13px">Rua Almerinda Silveira Coelho, 545 – Jardim Nova América, Maringá/PR<br>Seg. a sex.: 08h–12h · 13h30–18h<br>Atendemos Sarandi, Maringá, Paiçandu, Marialva e região<br><a href="tel:+5544998034786">(44) 99803-4786</a></p>
      </aside>
    </div>
  </section>

  <section class="section section--alt">
    <div class="container">
      <div class="final-cta">
        <span class="eyebrow">Fale com a DT28</span>
        <h2>{final_q}</h2>
        <p>Envie o modelo, ano do veículo e os sintomas apresentados. Nossa equipe poderá orientar você sobre o próximo passo para avaliação do veículo.</p>
        <div class="cta-row">
          <a class="btn btn-primary btn-lg" href="{wa_specific}"><svg class="icon icon-sm" aria-hidden="true"><use href="#i-whatsapp"/></svg> Falar com a DT28 no WhatsApp</a>
        </div>
      </div>
    </div>
  </section>
</main>
{footer}
"""

ALL_PAGES = {
    "dualogic": {"name": "Dualogic", "slug": "cambio-dualogic"},
    "imotion": {"name": "I-MOTION", "slug": "cambio-i-motion"},
    "automatizado": {"name": "Automatizado", "slug": "cambio-automatizado"},
    "dsg": {"name": "DSG", "slug": "cambio-dsg"},
    "cvt": {"name": "CVT", "slug": "cambio-cvt"},
    "powershift": {"name": "PowerShift", "slug": "cambio-powershift"},
    "diálise": {"name": "Troca de óleo por diálise", "slug": "troca-de-oleo-cambio-automatico", "label": "Troca de óleo por diálise"},
    "tcm": {"name": "TCM", "slug": "programacao-tcm", "label": "Diagnóstico e programação de TCM"},
    "sinais": {"name": "câmbio automático", "slug": "sinais-de-problema-no-cambio-automatico", "label": "Sinais de problema no câmbio automático"},
}

# Artigos de sintomas (gen_artigos.py)
ALL_PAGES.update({
    "art-patinando": {"name": "câmbio automático", "slug": "cambio-automatico-patinando", "label": "Câmbio automático patinando"},
    "art-tranco": {"name": "câmbio automático", "slug": "cambio-automatico-dando-tranco", "label": "Câmbio automático dando tranco"},
    "art-cvt": {"name": "CVT", "slug": "cambio-cvt-perdendo-forca", "label": "CVT patinando ou perdendo força"},
    "art-powershift": {"name": "PowerShift", "slug": "powershift-trepidando", "label": "PowerShift trepidando"},
    "art-neutro": {"name": "automatizado", "slug": "cambio-automatizado-caindo-em-neutro", "label": "Automatizado caindo em neutro"},
})

def label(v):
    return v.get("label", f"Câmbio {v['name']}")

def related_row(exclude_key):
    links = []
    for k, v in ALL_PAGES.items():
        if k == exclude_key:
            continue
        links.append(f'<a href="/{v["slug"]}">{label(v)}</a>')
    return "\n          ".join(links)

def faq_block(items):
    out = []
    for i, (q, a) in enumerate(items):
        open_attr = " open" if i == 0 else ""
        out.append(f'<details class="faq-item"{open_attr}><summary class="faq-q">{q}<span class="plus"></span></summary><div class="faq-a">{a}</div></details>')
    return "\n          ".join(out)

def faq_schema(items):
    return {
        "@context": "https://schema.org", "@type": "FAQPage",
        "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}}
            for q, a in items
        ]
    }

PROVIDER = {"@type": "AutoRepair", "@id": "https://www.dt28cambioautomaticos.com.br/#empresa",
            "name": "DT28 Câmbios Automáticos", "telephone": "+55-44-99803-4786",
            "url": "https://www.dt28cambioautomaticos.com.br/",
            "address": {"@type": "PostalAddress", "streetAddress": "Rua Almerinda Silveira Coelho, 545 - Jardim Nova América",
                        "addressLocality": "Maringá", "addressRegion": "PR", "postalCode": "87047-061", "addressCountry": "BR"}}

AREA = [{"@type": "City", "name": c} for c in ("Sarandi", "Maringá", "Paiçandu", "Marialva")]

def breadcrumb_schema(name, url):
    return {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Início", "item": "https://www.dt28cambioautomaticos.com.br/"},
            {"@type": "ListItem", "position": 2, "name": name, "item": url}
        ]
    }

def build_page(key, title, description, h1, lead, eyebrow, body_html, faq_items, wa_msg,
                hero_img, hero_img_alt, hero_img_w, hero_img_h, kind="service", final_q=None, cta_text=None, date_published="2026-10-25"):
    info = ALL_PAGES[key]
    ex = EXTRA.get(key, {})
    title = ex.get("title", title)
    h1 = ex.get("h1", h1)
    description = ex.get("description", description)
    body_html = body_html + ex.get("body", "")
    fix = ex.get("faq_fix", {})
    faq_items = [(q, fix.get(q, a)) for q, a in faq_items] + ex.get("faq", [])
    canonical = f"https://www.dt28cambioautomaticos.com.br/{info['slug']}"
    wa_link = wa(wa_msg)
    wa_geral = wa("Olá! Vim pelo site da DT28 e gostaria de falar sobre o câmbio do meu carro.")

    schema_list = [
        breadcrumb_schema(label(info), canonical),
        faq_schema(faq_items),
        {
            "@context": "https://schema.org", "@type": "Service",
            "name": h1,
            "serviceType": label(info),
            "provider": PROVIDER,
            "areaServed": AREA,
            "url": canonical
        } if kind == "service" else {
            "@context": "https://schema.org", "@type": "Article",
            "headline": h1, "description": description, "inLanguage": "pt-BR",
            "author": {"@type": "Organization", "name": "DT28 Câmbios Automáticos"},
            "publisher": PROVIDER, "mainEntityOfPage": canonical,
            "datePublished": date_published, "dateModified": max(date_published, "2026-10-30"),
            "image": "https://www.dt28cambioautomaticos.com.br" + hero_img
        }
    ]
    # combine as @graph
    schema = json.dumps({"@context": "https://schema.org", "@graph": schema_list}, ensure_ascii=False)

    html = PAGE_TMPL.format(
        title=title, description=description, canonical=canonical,
        schema=schema, sprite=sprite,
        header=HEADER_TMPL.format(wa_geral=wa_geral),
        crumb=label(info),
        final_q=final_q or f"Está com problema no câmbio {info['name']}?",
        cta_text=cta_text or f"Falar com um especialista em {info['name']}",
        eyebrow=eyebrow, h1=h1, lead=lead,
        wa_specific=wa_link, short_name=info["name"],
        hero_img=hero_img, hero_img_alt=hero_img_alt, hero_img_w=hero_img_w, hero_img_h=hero_img_h,
        body=body_html,
        faq_html=faq_block(faq_items),
        related_links=related_row(key),
        footer=FOOTER_TMPL.format(wa_geral=wa_geral),
    )
    with open(f"{BUILD}/{info['slug']}.html", "w", encoding="utf-8") as f:
        f.write(html)
    print("wrote", info["slug"] + ".html", len(html), "bytes")


# ---------------------------------------------------------------
# DUALOGIC
# ---------------------------------------------------------------
build_page(
    key="dualogic",
    title="Câmbio Dualogic em Sarandi e Maringá | DT28",
    description="Dualogic desengatando ou indo para o neutro sozinho? Reparo de atuador, bomba e embreagem no Palio, Punto e Strada, com garantia por escrito. Fale com a DT28.",
    h1="Câmbio Dualogic em Sarandi e Maringá",
    lead="A DT28 Câmbios Automáticos é referência regional em diagnóstico, manutenção e reparo de transmissões Dualogic.",
    eyebrow="Especialista em Dualogic",
    wa_msg="Olá! Meu carro tem câmbio Dualogic e está com problema. Carro/ano: ____ Sintoma: ____",
    body_html="""
        <h2>O que é o câmbio Dualogic</h2>
        <p>O Dualogic é um sistema de transmissão automatizada: parte de uma caixa de câmbio manual, mas as trocas de marcha e o acionamento da embreagem são controlados eletronicamente, sem pedal de embreagem para o motorista. Por depender de atuadores eletro-hidráulicos e de uma central eletrônica própria, o funcionamento suave do Dualogic está diretamente ligado à calibração e à leitura eletrônica corretas do sistema.</p>

        <h2>Principais sintomas de problema no câmbio Dualogic</h2>
        <ul>
          <li>Trancos ao trocar de marcha</li>
          <li>Demora para engatar ou confirmar a marcha</li>
          <li>Marcha neutra inesperada durante a condução</li>
          <li>Dificuldade para sair do ponto morto</li>
          <li>Luz de câmbio ou de injeção acesa no painel</li>
          <li>Ativação do modo de segurança/emergência</li>
        </ul>

        <h2>Possíveis causas</h2>
        <p>Os sintomas do Dualogic podem estar relacionados a diferentes fatores — atuador de embreagem, unidade eletrônica (TCM), calibração das trocas, desgaste da embreagem ou componentes mecânicos internos. Cada caso tem uma origem própria, e a causa exata só é confirmada com diagnóstico eletrônico.</p>

        <h2>A importância do diagnóstico</h2>
        <p>Como o Dualogic depende de leitura eletrônica precisa, o diagnóstico antes de qualquer reparo evita a troca desnecessária de peças e direciona o serviço diretamente para a causa real do problema — economizando tempo e evitando gastos que não resolveriam o sintoma.</p>

        <h2>Serviços realizados pela DT28 em câmbio Dualogic</h2>
        <ul>
          <li>Diagnóstico eletrônico do sistema Dualogic</li>
          <li>Manutenção preventiva e corretiva</li>
          <li>Reparo de componentes do câmbio</li>
          <li>Leitura e programação de TCM com aparelho avançado, quando aplicável ao veículo</li>
        </ul>
        <p>Não trabalhamos apenas com a troca de peças: nosso objetivo é identificar a causa do problema e executar o reparo adequado.</p>
    """,
    faq_items=[
        ("Vocês trabalham com Dualogic?", "Sim. A DT28 é especializada em diagnóstico, manutenção e reparo de transmissões Dualogic."),
        ("O Dualogic precisa de óleo específico?", "Cada aplicação tem uma especificação própria de fluido. Avaliamos o veículo para indicar o produto e o procedimento corretos."),
        ("Dá para reparar sem trocar o câmbio inteiro?", "Em muitos casos sim. O problema costuma estar em componentes específicos, como o atuador ou a embreagem, e pode ser resolvido com reparo direcionado após o diagnóstico."),
    ],
    hero_img="/img/componente-dualogic.webp",
    hero_img_alt="Unidade de câmbio Dualogic sobre bancada da DT28 Câmbios Automáticos",
    hero_img_w="715", hero_img_h="525",
)

# ---------------------------------------------------------------
# I-MOTION
# ---------------------------------------------------------------
build_page(
    key="imotion",
    title="Câmbio I-MOTION em Sarandi e Maringá | DT28",
    description="I-Motion desengatando ou indo para o neutro sozinho? Especialistas em Gol, Fox, Up e Voyage. Diagnóstico eletrônico e garantia por escrito. Fale com a DT28.",
    h1="Câmbio I-MOTION em Sarandi e Maringá",
    lead="A DT28 Câmbios Automáticos é referência regional em diagnóstico, manutenção e reparo de transmissões I-MOTION.",
    eyebrow="Especialista em I-MOTION",
    wa_msg="Olá! Meu carro tem câmbio I-MOTION e está com problema. Carro/ano: ____ Sintoma: ____",
    body_html="""
        <h2>O que é o câmbio I-MOTION</h2>
        <p>O I-MOTION é um sistema de transmissão automatizada: assim como o Dualogic, parte de uma caixa manual, mas as trocas de marcha e o acionamento da embreagem são feitos por atuadores eletrônicos, sem pedal de embreagem para o motorista. O bom funcionamento depende diretamente da calibração eletrônica e da leitura correta dos sensores do sistema.</p>

        <h2>Principais sintomas de problema no câmbio I-MOTION</h2>
        <ul>
          <li>Trancos nas trocas de marcha</li>
          <li>Patinação ou hesitação na aceleração</li>
          <li>Demora para engatar a marcha</li>
          <li>Luz de câmbio ou de injeção acesa</li>
          <li>Ativação do modo de emergência</li>
          <li>Dificuldade para engrenar a partir do ponto morto</li>
        </ul>

        <h2>Possíveis causas</h2>
        <p>Os sintomas do I-MOTION podem ter origem em diferentes pontos — atuador de marchas, embreagem, unidade eletrônica (TCM) ou calibração do sistema. Cada veículo apresenta um quadro próprio, e a causa exata só é confirmada com diagnóstico eletrônico.</p>

        <h2>A importância do diagnóstico</h2>
        <p>O diagnóstico eletrônico permite identificar exatamente qual componente está gerando o sintoma antes de qualquer reparo, evitando substituições desnecessárias e direcionando o serviço para a causa real do problema.</p>

        <h2>Serviços realizados pela DT28 em câmbio I-MOTION</h2>
        <ul>
          <li>Diagnóstico eletrônico do sistema I-MOTION</li>
          <li>Manutenção preventiva e corretiva</li>
          <li>Reparo de componentes do câmbio</li>
          <li>Leitura e programação de TCM com aparelho avançado, quando aplicável ao veículo</li>
        </ul>
        <p>Não trabalhamos apenas com a troca de peças: nosso objetivo é identificar a causa do problema e executar o reparo adequado.</p>
    """,
    faq_items=[
        ("Vocês trabalham com I-MOTION?", "Sim. A DT28 é especializada em diagnóstico, manutenção e reparo de transmissões I-MOTION."),
        ("Qual a diferença entre I-MOTION e um câmbio automático convencional?", "O I-MOTION é uma transmissão automatizada: usa uma base de câmbio manual com acionamento eletrônico da embreagem e das marchas, diferente do automático convencional, que utiliza conversor de torque."),
        ("Dá para reparar sem trocar o câmbio inteiro?", "Em muitos casos sim. O problema costuma estar em componentes específicos, e pode ser resolvido com reparo direcionado após o diagnóstico."),
    ],
    hero_img="/img/componente-imotion.webp",
    hero_img_alt="Unidade de câmbio I-MOTION sobre bancada da DT28 Câmbios Automáticos",
    hero_img_w="715", hero_img_h="525",
)

# ---------------------------------------------------------------
# AUTOMATIZADO
# ---------------------------------------------------------------
build_page(
    key="automatizado",
    title="Câmbio Automatizado em Sarandi e Maringá | DT28",
    description="Dualogic, I-Motion ou Easytronic desengatando ou indo para o neutro sozinho? Diagnóstico eletrônico e reparo com garantia por escrito. Fale com a DT28.",
    h1="Câmbio Automatizado em Sarandi e Maringá",
    lead="Trabalhamos com diagnóstico, manutenção e reparo de sistemas de câmbio automatizado, com destaque para Dualogic e I-MOTION.",
    eyebrow="Câmbio automatizado",
    wa_msg="Olá! Meu carro tem câmbio automatizado e está com problema. Carro/ano: ____ Sintoma: ____",
    body_html="""
        <h2>O que é o câmbio automatizado</h2>
        <p>Automatizado é o nome dado às transmissões que utilizam uma caixa de câmbio manual com o acionamento das marchas e da embreagem controlado eletronicamente, sem embreagem manual para o motorista. Dualogic, I-MOTION e EASYTRONIC são exemplos desse tipo de sistema, cada um com sua própria central eletrônica e lógica de funcionamento.</p>

        <h2>Principais sintomas de problema no câmbio automatizado</h2>
        <ul>
          <li>Trancos nas trocas de marcha</li>
          <li>Demora para engatar ou confirmar a marcha</li>
          <li>Falhas nas trocas</li>
          <li>Luz de câmbio ou de injeção acesa</li>
          <li>Ativação do modo de emergência</li>
        </ul>

        <h2>Possíveis causas</h2>
        <p>Como o sistema depende de atuadores eletrônicos, embreagem e uma unidade de controle própria, os sintomas podem ter diferentes origens. A causa exata é identificada por meio de diagnóstico eletrônico, específico para cada sistema.</p>

        <h2>A importância do diagnóstico</h2>
        <p>Cada sistema automatizado tem particularidades de calibração e leitura eletrônica. Por isso, o diagnóstico correto — específico para Dualogic, I-MOTION ou EASYTRONIC — é o que direciona o reparo para a causa real do problema.</p>

        <h2>Serviços realizados pela DT28 em câmbio automatizado</h2>
        <ul>
          <li>Diagnóstico eletrônico especializado por sistema</li>
          <li>Manutenção preventiva e corretiva</li>
          <li>Reparo de componentes do câmbio</li>
          <li>Leitura e programação de TCM com aparelho avançado, quando aplicável ao veículo</li>
        </ul>
        <div class="content-image">
          <img src="/img/componente-imotion.webp" alt="Unidade de câmbio I-MOTION sobre bancada da DT28 Câmbios Automáticos" loading="lazy" decoding="async" width="715" height="525">
          <span class="content-image-cap">I-MOTION: um dos sistemas automatizados atendidos pela DT28</span>
        </div>

        <p>Veja o conteúdo específico de <a href="/cambio-dualogic">câmbio Dualogic</a> e <a href="/cambio-i-motion">câmbio I-MOTION</a>, nossos dois sistemas automatizados de maior especialização.</p>
    """,
    faq_items=[
        ("O câmbio automatizado precisa de manutenção?", "A manutenção depende do sistema, do veículo, das condições de uso e do histórico da transmissão. O ideal é realizar uma avaliação técnica."),
        ("Automatizado é a mesma coisa que automático?", "Não. O automatizado parte de uma base de câmbio manual com acionamento eletrônico das marchas e da embreagem. O automático convencional usa conversor de torque."),
        ("Vocês atendem Dualogic e I-MOTION?", "Sim, são nossas duas maiores especialidades dentro dos sistemas automatizados."),
    ],
    hero_img="/img/componente-dualogic.webp",
    hero_img_alt="Unidade de câmbio Dualogic sobre bancada da DT28 Câmbios Automáticos",
    hero_img_w="715", hero_img_h="525",
)

# ---------------------------------------------------------------
# DSG
# ---------------------------------------------------------------
build_page(
    key="dsg",
    title="Manutenção de Câmbio DSG em Sarandi e Maringá | DT28",
    description="DSG com tranco, solavanco ou luz de câmbio acesa? Reparo de mecatrônica e embreagem dupla em Jetta, Golf, Tiguan e Audi, com garantia por escrito.",
    h1="Câmbio DSG em Sarandi e Maringá",
    lead="Trabalhamos com diagnóstico e manutenção de transmissões DSG, incluindo mecatrônica e leitura eletrônica.",
    eyebrow="Especialista em DSG",
    wa_msg="Olá! Meu carro tem câmbio DSG e está com problema. Carro/ano: ____ Sintoma: ____",
    body_html="""
        <h2>O que é o câmbio DSG</h2>
        <p>O DSG é uma transmissão automática de dupla embreagem: utiliza dois conjuntos de embreagem que trabalham de forma alternada para realizar trocas de marcha rápidas, sem interrupção de torque. O controle é feito por uma unidade eletrônica (mecatrônica), responsável por comandar embreagens e atuadores.</p>

        <h2>Principais sintomas de problema no câmbio DSG</h2>
        <ul>
          <li>Trancos nas trocas de marcha</li>
          <li>Vibração ao arrancar ou em baixa velocidade</li>
          <li>Ruído incomum durante as trocas</li>
          <li>Luz de câmbio acesa no painel</li>
          <li>Ativação do modo de emergência</li>
        </ul>

        <h2>Possíveis causas</h2>
        <p>Os sintomas do DSG costumam estar relacionados à mecatrônica, às embreagens duplas ou ao nível e qualidade do óleo da transmissão. A confirmação da causa depende de diagnóstico eletrônico específico para o sistema.</p>

        <h2>A importância do diagnóstico</h2>
        <p>Por ser um sistema de dupla embreagem com controle totalmente eletrônico, o DSG exige leitura eletrônica precisa antes de qualquer intervenção, evitando reparo ou troca de peças sem necessidade.</p>

        <h2>Serviços realizados pela DT28 em câmbio DSG</h2>
        <ul>
          <li>Diagnóstico eletrônico do sistema DSG</li>
          <li>Manutenção preventiva e corretiva</li>
          <li>Reparo de mecatrônica</li>
          <li>Leitura e programação de TCM com aparelho avançado (compatível com DQ200, DQ250 e outros)</li>
          <li>Troca de óleo por diálise, conforme aplicação da transmissão</li>
        </ul>

        <div class="content-image">
          <img src="/img/tcm-programacao.webp" alt="Programação de TCM da DT28 em módulo Audi DQ200/0CW com notebook" loading="lazy" decoding="async" width="926" height="675">
          <span class="content-image-cap">Programação de TCM com aparelho avançado, compatível com DQ200 e DQ250</span>
        </div>

        <div class="content-image">
          <img src="/img/componente-dsg.webp" alt="Unidade de câmbio DSG de dupla embreagem sobre bancada da DT28 Câmbios Automáticos" loading="lazy" decoding="async" width="307" height="297">
          <span class="content-image-cap">Unidade DSG de dupla embreagem em diagnóstico na oficina DT28</span>
        </div>
    """,
    faq_items=[
        ("Vocês trabalham com DSG?", "Sim. A DT28 trabalha com transmissões DSG."),
        ("Vocês fazem troca de óleo por diálise no DSG?", "Sim. A DT28 realiza troca de fluido utilizando equipamento de diálise, conforme aplicação e especificação da transmissão."),
        ("Quais modelos de mecatrônica DSG vocês atendem?", "Trabalhamos com programação de TCM com aparelho avançado, incluindo DQ200, DQ250 e outros. Envie o modelo e o ano do seu carro pelo WhatsApp para confirmarmos o atendimento."),
    ],
    hero_img="/img/componente-mecatronica-vw.webp",
    hero_img_alt="Módulo de mecatrônica do câmbio DSG Volkswagen sobre bancada da DT28 Câmbios Automáticos",
    hero_img_w="815", hero_img_h="675",
)

# ---------------------------------------------------------------
# CVT
# ---------------------------------------------------------------
build_page(
    key="cvt",
    title="Manutenção de Câmbio CVT em Sarandi e Maringá | DT28",
    description="Câmbio CVT patinando ou perdendo aceleração? Especialistas em Honda, Nissan, Toyota e Renault: correia, polias, corpo de válvulas e óleo por diálise.",
    h1="Câmbio CVT em Sarandi e Maringá",
    lead="Trabalhamos com diagnóstico e manutenção de transmissões CVT, da correia ao corpo de válvulas.",
    eyebrow="Especialista em CVT",
    wa_msg="Olá! Meu carro tem câmbio CVT e gostaria de um diagnóstico/orçamento. Carro/ano: ____ Sintoma: ____",
    body_html="""
        <h2>O que é o câmbio CVT</h2>
        <p>O CVT (transmissão continuamente variável) não utiliza marchas fixas: um sistema de polias e correia (ou corrente) varia a relação de transmissão de forma contínua, controlado por uma unidade eletrônica (TCM) que ajusta a tensão e a posição das polias conforme a condução.</p>

        <h2>Principais sintomas de problema no câmbio CVT</h2>
        <ul>
          <li>Patinação, principalmente em acelerações</li>
          <li>Sensação de "elástico" — motor acelera sem resposta proporcional</li>
          <li>Ruído ou vibração durante a condução</li>
          <li>Superaquecimento da transmissão</li>
          <li>Luz de câmbio acesa no painel</li>
        </ul>

        <h2>Possíveis causas</h2>
        <p>Os sintomas do CVT costumam estar relacionados ao desgaste da correia ou corrente, ao corpo de válvulas, à unidade eletrônica (TCM) ou ao óleo fora da especificação correta para o sistema. O diagnóstico eletrônico é o que confirma a causa real.</p>

        <h2>A importância do diagnóstico</h2>
        <p>Como o CVT é sensível à especificação do óleo e à calibração eletrônica, o diagnóstico antes do reparo evita intervenções desnecessárias e direciona o serviço para a causa correta — que pode ser um componente específico, e não o câmbio inteiro.</p>

        <h2>Serviços realizados pela DT28 em câmbio CVT</h2>
        <ul>
          <li>Diagnóstico eletrônico especializado em CVT</li>
          <li>Manutenção de correia, polias e corpo de válvulas</li>
          <li>Leitura e programação de TCM com aparelho avançado</li>
          <li>Troca de óleo por diálise, conforme aplicação da transmissão</li>
        </ul>

        <div class="content-image">
          <img src="/img/dialise-oleo.webp" alt="Equipamento de troca de óleo por diálise da DT28 Câmbios Automáticos" loading="lazy" decoding="async" width="287" height="293">
          <span class="content-image-cap">Troca de óleo por diálise: fluido limpo, mais vida útil para a transmissão</span>
        </div>
    """,
    faq_items=[
        ("Vocês trabalham com CVT?", "Sim. A DT28 trabalha com transmissões CVT."),
        ("Vocês fazem troca de óleo CVT por diálise?", "Sim. A DT28 realiza troca de fluido utilizando equipamento de diálise, conforme aplicação e especificação da transmissão."),
        ("Patinação no CVT sempre significa troca da correia?", "Não necessariamente. A patinação pode estar relacionada à correia, ao corpo de válvulas ou à TCM. O diagnóstico é o que indica o componente exato."),
    ],
    hero_img="/img/componente-cvt.webp",
    hero_img_alt="Unidade de câmbio CVT sobre bancada da DT28 Câmbios Automáticos",
    hero_img_w="297", hero_img_h="287",
)

exec(open(os.path.join(BUILD, "gen_pages_novas.py"), encoding="utf-8").read())
exec(open(os.path.join(BUILD, "gen_artigos.py"), encoding="utf-8").read())
print("done")
