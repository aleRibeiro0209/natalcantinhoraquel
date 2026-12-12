@php
    $metaTitle = 'Nosso Natal está chegando! 🎄';
    $metaDescription = 'Dias 24 e 25 de dezembro, às 20h, no Cantinho da Raquel. Confirme sua presença até 22/12 e escolha o que vai levar para a ceia!';
    $metaImage = asset('images/og-natal.jpg');
    $metaUrl = url('/');
@endphp
{{-- Compartilhamento de links (WhatsApp, Facebook, Instagram, Telegram, iMessage, X/Twitter, LinkedIn) --}}
<meta name="description" content="{{ $metaDescription }}">
<meta name="theme-color" content="#2e4a3c">
<link rel="canonical" href="{{ $metaUrl }}">

<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Cantinho da Raquel">
<meta property="og:title" content="{{ $metaTitle }}">
<meta property="og:description" content="{{ $metaDescription }}">
<meta property="og:url" content="{{ $metaUrl }}">
<meta property="og:image" content="{{ $metaImage }}">
<meta property="og:image:secure_url" content="{{ $metaImage }}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Convite: Nosso Natal está chegando! 24 e 25 de dezembro às 20h no Cantinho da Raquel">

<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{{ $metaTitle }}">
<meta name="twitter:description" content="{{ $metaDescription }}">
<meta name="twitter:image" content="{{ $metaImage }}">
<meta name="twitter:image:alt" content="Convite: Nosso Natal está chegando! 24 e 25 de dezembro às 20h">
