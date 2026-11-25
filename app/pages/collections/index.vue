<script setup lang="ts">
import AppTopbar from '~/components/layout/AppTopbar.vue'
import SectionHeader from '~/components/layout/SectionHeader.vue'
import CollectionCard from '~/components/collection/CollectionCard.vue'
import UiEmptyState from '~/components/ui/UiEmptyState.vue'
import UiButton from '~/components/ui/UiButton.vue'

useHead({ title: 'Collections' })
const library = useLibraryStore()
const createCollection = useCreateCollectionStore()
</script>

<template>
  <div>
    <AppTopbar title="Collections" :count="library.collections.length" show-view-toggle show-sort />

    <div class="flex flex-col gap-[18px] px-7 pb-7 pt-1 max-md:px-4">
      <SectionHeader title="All collections">
        <template #action>
          <UiButton variant="solid" size="md" @click="createCollection.show()">
            <Icon name="lucide:plus" :size="14" />
            New collection
          </UiButton>
        </template>
      </SectionHeader>

      <div class="grid grid-cols-2 gap-4 max-md:grid-cols-1">
        <CollectionCard
          v-for="collection in library.collections"
          :key="collection.id"
          :collection="collection"
        />
      </div>

      <UiEmptyState
        v-if="!library.collections.length"
        icon="lucide:library"
        title="No collections yet."
        description="Group related saves into shelves you can come back to."
      />
    </div>
  </div>
</template>
