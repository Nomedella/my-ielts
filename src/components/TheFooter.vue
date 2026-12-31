<script setup>
const year = (new Date()).getFullYear()
</script>

<template>
  <footer class="px-4 py-6 dark:bg-gray-800 2xl:px-0 md:py-10">
    <p class="text-center text-sm text-gray-500 dark:text-gray-400">
      &copy; {{ year }} zhaozk &middot; Based on Frank's My IELTS.
    </p>
  </footer>
</template>
