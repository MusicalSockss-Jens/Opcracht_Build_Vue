<script setup>
import LegalLayout from '../../components/LegalLayout.vue'
</script>

<template>
  <LegalLayout title="Toegankelijkheid">
    <p>
      Wij willen dat De Digitale Kamer van Stille Post toegankelijk is voor
      zoveel mogelijk mensen, in lijn met WCAG 2.1 / 2.2 niveau AA en de
      European Accessibility Act (EAA).
    </p>

    <h2>Wat we doen</h2>
    <ul>
      <li>Semantische HTML voor koppen, navigatie, knoppen en dialogen</li>
      <li>Toetsenbordbediening en zichtbare focusstaten</li>
      <li>Contrastverhoudingen die voldoen aan AA voor tekst</li>
      <li>Labels bij formuliervelden en duidelijke knopteksten</li>
      <li>Kaartmarkeringen met beschrijvende aria-labels</li>
    </ul>

    <h2>Bekende beperkingen</h2>
    <p>
      De interactieve kaart is complex. Sommige ruimtelijke handelingen
      (pan, zoom, clusters) zijn makkelijker met muis of touch. Alle
      gedenkplaatsen blijven bereikbaar via de lijst “Alle gedenkplaatsen”.
    </p>

    <h2>Feedback</h2>
    <p>
      Merk je een toegankelijkheidsprobleem? Laat het weten via
      <a href="https://nunziov.be/" rel="noopener noreferrer">nunziov.be</a>
      zodat we het kunnen verbeteren.
    </p>
  </LegalLayout>
</template>
