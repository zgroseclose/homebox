<template>
  <div class="flex flex-col gap-2">
    <div class="relative h-[400px] w-full overflow-hidden rounded-md border bg-muted/40">
      <model-viewer
        v-if="ready"
        :src="src"
        :alt="title"
        camera-controls
        touch-action="pan-y"
        auto-rotate
        auto-rotate-delay="3000"
        shadow-intensity="1"
        ar
        ar-modes="webxr scene-viewer quick-look"
        ar-scale="fixed"
        class="block size-full"
        @load="onLoad"
        @error="onError"
      >
        <!-- `slot` here is the native web-component slot of <model-viewer>, not Vue's deprecated syntax. -->
        <!-- eslint-disable vue/no-deprecated-slot-attribute -->
        <button
          slot="ar-button"
          type="button"
          :class="buttonVariants({ size: 'sm' })"
          class="absolute bottom-3 right-3 gap-1"
        >
          <MdiCubeScan class="size-4" aria-hidden="true" />
          {{ $t("components.item.model_viewer.view_in_ar") }}
        </button>
        <!-- eslint-enable vue/no-deprecated-slot-attribute -->
      </model-viewer>
      <p v-if="failed" class="absolute inset-0 flex items-center justify-center p-4 text-sm text-foreground/70">
        {{ $t("components.item.model_viewer.load_failed") }}
      </p>
    </div>
    <div class="flex flex-wrap items-center justify-between gap-2 text-sm">
      <span class="truncate font-medium">{{ title }}</span>
      <span v-if="dimensions" class="text-foreground/70">
        {{ $t("components.item.model_viewer.bounding_box") }}: {{ dimensions }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
  import MdiCubeScan from "~icons/mdi/cube-scan";
  import { buttonVariants } from "@/components/ui/button";

  defineProps<{
    src: string;
    title: string;
  }>();

  const ready = ref(false);
  const failed = ref(false);
  const dimensions = ref<string | null>(null);

  onMounted(async () => {
    // model-viewer registers a custom element and touches browser-only APIs,
    // so it is loaded lazily on the client and only on pages that need it.
    await import("@google/model-viewer");
    ready.value = true;
  });

  type ModelViewerElement = HTMLElement & {
    getDimensions?: () => { x: number; y: number; z: number };
  };

  // Show the model's bounding box (glTF units are metres) so a scan can be
  // sanity-checked against the item's recorded measurements.
  function onLoad(event: Event) {
    failed.value = false;
    const el = event.target as ModelViewerElement;
    const size = el.getDimensions?.();
    if (!size) {
      return;
    }
    const cm = (m: number) => (m * 100).toFixed(1);
    dimensions.value = `${cm(size.x)} × ${cm(size.z)} × ${cm(size.y)} cm (W × D × H)`;
  }

  function onError() {
    failed.value = true;
  }
</script>
