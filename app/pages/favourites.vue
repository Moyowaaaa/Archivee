<script setup lang="ts">
import AppTopbar from "~/components/layout/AppTopbar.vue";
import ItemList from "~/components/items/ItemList.vue";
import ExtractionStatus from "~/components/items/ExtractionStatus.vue";
import FavouritesSkeleton from "~/components/skeleton/FavouritesSkeleton.vue";

useHead({ title: "Favourites" });
const library = useLibraryStore();
const favouriteQuery = useSavedItemsQuery(
  computed(() => ({
    limit: 50,
    isFavorite: true,
    sort: apiSort(library.sort),
  })),
);

const favouritesPending = favouriteQuery.isPending;
const favourites = computed(
  () =>
    favouriteQuery.data.value?.pages.flatMap((page) =>
      page.data.map(mapApiItem),
    ) ?? [],
);
useExtractionPoll(favourites);
const collectionSpread = computed(
  () =>
    new Set(
      favourites.value.flatMap(
        (i) => i.collectionIds ?? (i.collectionId ? [i.collectionId] : []),
      ),
    ).size,
);
</script>

<template>
  <div>
    <AppTopbar
      title="Favourites"
      :count="library.favouriteCount"
      show-view-toggle
      show-sort
    />

    <div class="flex flex-col gap-[18px] px-7 pb-7 pt-1 max-md:px-4">
      <p class="text-sm-md text-fg-secondary">
        Your starred shelf — {{ library.favouriteCount }} favourite<span
          v-if="library.favouriteCount !== 1"
          >s</span
        >
        <span v-if="collectionSpread > 1"> across </span>
        <span v-else> in</span>
        {{ collectionSpread }} collection<span v-if="collectionSpread > 1"
          >s</span
        >
      </p>

      <FavouritesSkeleton v-if="favouritesPending" :view="library.view" />

      <ItemList
        v-else-if="favourites.length && library.view === 'list'"
        :items="favourites"
      />

      <div
        v-else-if="favourites.length"
        class="grid grid-cols-2 gap-3.5 max-md:grid-cols-1"
      >
        <NuxtLink
          v-for="item in favourites"
          :key="item.id"
          :to="`/items/${item.id}`"
          class="flex flex-col gap-1.5 rounded-md border border-border bg-surface p-[18px] transition-colors hover:border-fg-tertiary/40"
        >
          <div class="flex items-center justify-between">
            <span
              class="text-2xs-plus font-bold uppercase tracking-[0.8px] text-accent-text"
            >
              ★ Favourite
            </span>
            <Icon
              name="lucide:star"
              :size="15"
              class="fill-accent text-accent"
            />
          </div>
          <span class="line-wrap text-base-md font-semibold text-fg">{{
            item.title
          }}</span>
          <span class="text-xs text-fg-tertiary">
            {{ item.siteName }} · Saved {{ formatRelative(item.savedAt) }}
          </span>
          <ExtractionStatus :item="item" compact />
        </NuxtLink>
      </div>

      <UiButton
        v-if="favouriteQuery.hasNextPage.value"
        variant="outline"
        size="md"
        class="self-center"
        :disabled="favouriteQuery.isFetchingNextPage.value"
        @click="favouriteQuery.fetchNextPage()"
      >
        {{ favouriteQuery.isFetchingNextPage.value ? "Loading…" : "Load more" }}
      </UiButton>

      <UiEmptyState
        v-if="!favouritesPending && !favourites.length"
        icon="lucide:star"
        title="No favourites yet."
        description="Star an item from any list or the reader and it lands here."
      />
    </div>
  </div>
</template>
