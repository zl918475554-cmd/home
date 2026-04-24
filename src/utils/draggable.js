import { ref, reactive, onUnmounted, computed, inject } from "vue";

export const useElementDraggable = (elementId, elementRef) => {
  const dragMode = inject("dragMode", computed(() => false));
  const updateElementPosition = inject("updateElementPosition", () => {});
  const layoutManager = inject("layoutManager", null);

  const isDragging = ref(false);
  const dragStartPos = reactive({ x: 0, y: 0 });
  const elementStartPos = reactive({ x: 0, y: 0 });
  const originalTransform = ref("");
  const savedPosition = ref(null);

  const isInteractiveElement = (target) => {
    const interactiveTags = ["A", "BUTTON", "INPUT", "TEXTAREA", "SELECT", "OPTION", "LABEL"];
    if (interactiveTags.includes(target.tagName)) return true;

    const interactiveClasses = [
      "swiper-button",
      "swiper-pagination",
      "swiper-scrollbar",
      "el-button",
      "el-input",
      "el-select",
      "el-checkbox",
      "el-radio",
      "el-switch",
      "el-slider",
      "el-upload",
    ];

    for (const cls of interactiveClasses) {
      if (target.classList.contains(cls) || target.closest(`.${cls}`)) {
        return true;
      }
    }

    const parentA = target.closest("a");
    const parentButton = target.closest("button");
    const parentRoleButton = target.closest('[role="button"]');

    if (parentA) {
      const draggableParent = parentA.closest("[data-draggable-id]");
      if (draggableParent) {
        let parent = parentA.parentElement;
        let isDirectChild = false;
        while (parent && parent !== draggableParent) {
          if (
            parent.classList.contains("link") ||
            parent.classList.contains("social") ||
            parent.classList.contains("logo")
          ) {
            isDirectChild = true;
            break;
          }
          parent = parent.parentElement;
        }
        return isDirectChild;
      }
      return true;
    }

    if (parentButton || parentRoleButton) {
      const draggableParent = (parentButton || parentRoleButton).closest("[data-draggable-id]");
      if (draggableParent) {
        return false;
      }
      return true;
    }

    return false;
  };

  const handleMouseDown = (e) => {
    if (!dragMode.value) return;
    if (e.button !== 0) return;

    if (isInteractiveElement(e.target)) return;

    e.preventDefault();
    e.stopPropagation();

    if (!elementRef.value) return;

    const rect = elementRef.value.getBoundingClientRect();
    isDragging.value = true;
    dragStartPos.x = e.clientX;
    dragStartPos.y = e.clientY;
    elementStartPos.x = rect.left;
    elementStartPos.y = rect.top;

    originalTransform.value = elementRef.value.style.transform || "";
    elementRef.value.style.zIndex = "1000";
    elementRef.value.style.transition = "none";

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const handleMouseMove = (e) => {
    if (!isDragging.value || !elementRef.value) return;

    const dx = e.clientX - dragStartPos.x;
    const dy = e.clientY - dragStartPos.y;

    elementRef.value.style.transform = `translate(${dx}px, ${dy}px)`;
  };

  const handleMouseUp = () => {
    isDragging.value = false;

    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);

    if (elementRef.value) {
      const rect = elementRef.value.getBoundingClientRect();

      savedPosition.value = {
        id: elementId,
        x: rect.left,
        y: rect.top,
        width: rect.width,
        height: rect.height,
        position: "fixed",
      };

      updateElementPosition(savedPosition.value);

      elementRef.value.style.zIndex = "";
      elementRef.value.style.transition = "";
    }
  };

  const applySavedLayout = () => {
    if (!layoutManager || !elementRef.value) return;

    const savedLayout = layoutManager.getCurrentLayout();
    if (!savedLayout || !savedLayout.elements) return;

    const elementData = savedLayout.elements.find((el) => el.id === elementId);
    if (elementData) {
      elementRef.value.style.position = "fixed";
      elementRef.value.style.left = `${elementData.x}px`;
      elementRef.value.style.top = `${elementData.y}px`;
      elementRef.value.style.width = elementData.width ? `${elementData.width}px` : "";
      elementRef.value.style.zIndex = "100";
      elementRef.value.style.transform = "";
    }
  };

  onUnmounted(() => {
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
  });

  return {
    isDragging,
    dragMode,
    handleMouseDown,
    applySavedLayout,
  };
};

export const useLayoutManager = () => {
  const LAYOUT_STORAGE_KEY = "home_layout_config";
  const LAYOUT_PRESETS_KEY = "home_layout_presets";

  const getCurrentLayout = () => {
    try {
      const stored = localStorage.getItem(LAYOUT_STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  };

  const saveCurrentLayout = (elements) => {
    const layout = {
      timestamp: Date.now(),
      elements: elements.map((el) => ({
        id: el.id,
        x: el.x,
        y: el.y,
        width: el.width,
        height: el.height,
        position: el.position || "fixed",
      })),
    };
    localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(layout));
    return layout;
  };

  const restoreLayout = (layout) => {
    if (!layout || !layout.elements) return false;
    localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(layout));
    return true;
  };

  const resetLayout = () => {
    localStorage.removeItem(LAYOUT_STORAGE_KEY);
  };

  const getPresets = () => {
    try {
      const stored = localStorage.getItem(LAYOUT_PRESETS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  };

  const savePreset = (name, elements) => {
    const presets = getPresets();
    const preset = {
      id: `preset_${Date.now()}`,
      name: name || `布局 ${presets.length + 1}`,
      timestamp: Date.now(),
      elements: elements.map((el) => ({
        id: el.id,
        x: el.x,
        y: el.y,
        width: el.width,
        height: el.height,
        position: el.position || "fixed",
      })),
    };
    presets.push(preset);
    localStorage.setItem(LAYOUT_PRESETS_KEY, JSON.stringify(presets));
    return preset;
  };

  const deletePreset = (presetId) => {
    const presets = getPresets();
    const filtered = presets.filter((p) => p.id !== presetId);
    localStorage.setItem(LAYOUT_PRESETS_KEY, JSON.stringify(filtered));
    return filtered;
  };

  const applyPreset = (presetId) => {
    const presets = getPresets();
    const preset = presets.find((p) => p.id === presetId);
    if (preset) {
      return restoreLayout({
        timestamp: Date.now(),
        elements: preset.elements,
      });
    }
    return false;
  };

  return {
    getCurrentLayout,
    saveCurrentLayout,
    restoreLayout,
    resetLayout,
    getPresets,
    savePreset,
    deletePreset,
    applyPreset,
  };
};
