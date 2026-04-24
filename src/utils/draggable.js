import { ref, reactive, onUnmounted } from "vue";

export const useDraggable = () => {
  const isDragging = ref(false);
  const dragStartPos = reactive({ x: 0, y: 0 });
  const elementStartPos = reactive({ x: 0, y: 0 });
  const currentElement = ref(null);

  const handleMouseDown = (e, elementId, elementRef) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();

    isDragging.value = true;
    currentElement.value = { id: elementId, ref: elementRef };

    const rect = elementRef.getBoundingClientRect();
    dragStartPos.x = e.clientX;
    dragStartPos.y = e.clientY;
    elementStartPos.x = rect.left;
    elementStartPos.y = rect.top;

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const handleMouseMove = (e) => {
    if (!isDragging.value || !currentElement.value?.ref) return;

    const dx = e.clientX - dragStartPos.x;
    const dy = e.clientY - dragStartPos.y;

    const newX = elementStartPos.x + dx;
    const newY = elementStartPos.y + dy;

    currentElement.value.ref.style.position = "fixed";
    currentElement.value.ref.style.left = `${newX}px`;
    currentElement.value.ref.style.top = `${newY}px`;
    currentElement.value.ref.style.zIndex = "1000";
    currentElement.value.ref.style.transition = "none";
  };

  const handleMouseUp = () => {
    isDragging.value = false;

    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);

    if (currentElement.value) {
      currentElement.value.ref.style.zIndex = "";
      currentElement.value = null;
    }
  };

  onUnmounted(() => {
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
  });

  return {
    isDragging,
    handleMouseDown,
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
