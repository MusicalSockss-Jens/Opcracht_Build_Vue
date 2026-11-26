<script setup>
import LegalLayout from '../../components/LegalLayout.vue'
</script>

<template>
  <LegalLayout title="Cookiebeleid">
    <p>
      Deze demo plaatst geen tracking- of marketingcookies.
    </p>

    <h2>Lokale opslag</h2>
    <p>
      We gebruiken localStorage voor functionele voorkeuren van de herdenking:
    </p>
    <ul>
      <li><code>kaarsjes</code>: tellingen van aangestoken kaarsjes per plek</li>
      <li><code>mijn-kaarsjes</code>: welke plekken jij al een kaarsje gaf</li>
      <li><code>mijn-kaartjes</code>: boodschappen die jij achterliet</li>
    </ul>

    <h2>Technische middelen</h2>
    <p>
      De kaart- en lettertypediensten kunnen eigen technische cookies of
      vergelijkbare middelen gebruiken. Raadpleeg hun documentatie voor details.
    </p>

    <h2>Beheer</h2>
    <p>
      Je kunt localStorage wissen via de instellingen van je browser. Daarmee
      verdwijnen ook jouw kaarsjes en kaartjes op dit toestel.
    </p>
  </LegalLayout>
</template>
