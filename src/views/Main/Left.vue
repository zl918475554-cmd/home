<template>
  <div
    ref="leftContainerRef"
    :class="[store.mobileOpenState ? 'left hidden' : 'left', { 'drag-enabled': dragMode }]"
    :id="dragMode ? 'draggable-left' : undefined"
    @mousedown="handleContainerMouseDown"
  >
    <Message />
    <SocialLinks />
  </div>
</template>

<script setup>
import { mainStore } from "@/store";
import Message from "@/components/Message.vue";
import SocialLinks from "@/components/SocialLinks.vue";
import { useLayoutManager } from "@/utils/draggable.js";

const props = defineProps({
  dragMode: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["positionChange"]);

const store = mainStore();
const layoutManager = useLayoutManager();

const leftContainerRef = ref(null);
const isDragging = ref(false);
const dragStartPos = reactive({ x: 0, y: 0 });
const elementStartPos = reactive({ x: 0, y: 0 });
const originalStyle = reactive({
  position: null,
  left: null,
  top: null,
  width: null,
  zIndex: null,
  transition: null,
});

// 保存原始样式
const saveOriginalStyle = () => {
  if (!leftContainerRef.value) return;
  const style = window.getComputedStyle(leftContainerRef.value);
  originalStyle.position = style.position;
  originalStyle.left = style.left;
  originalStyle.top = style.top;
  originalStyle.width = style.width;
  originalStyle.zIndex = style.zIndex;
  originalStyle.transition = style.transition;
};

// 应用保存的布局
const applySavedLayout = () => {
  const savedLayout = layoutManager.getCurrentLayout();
  if (!savedLayout || !savedLayout.elements) return;

  const elementData = savedLayout.elements.find((el) => el.id === "draggable-left");
  if (elementData && leftContainerRef.value) {
    nextTick(() => {
      if (leftContainerRef.value) {
        leftContainerRef.value.style.position = "fixed";
        leftContainerRef.value.style.left = `${elementData.x}px`;
        leftContainerRef.value.style.top = `${elementData.y}px`;
        leftContainerRef.value.style.width = elementData.width ? `${elementData.width}px` : "50%";
        leftContainerRef.value.style.zIndex = "100";
      }
    });
  }
};

// 处理容器鼠标按下
const handleContainerMouseDown = (e) => {
  if (!props.dragMode) return;
  if (e.button !== 0) return;

  // 检查点击的是否是可交互元素
  const target = e.target;
  const interactiveTags = ["A", "BUTTON", "INPUT", "TEXTAREA", "SELECT", "OPTION"];
  const isInteractive = interactiveTags.includes(target.tagName) ||
    target.closest("a") ||
    target.closest("button") ||
    target.closest('[role="button"]');

  if (isInteractive) return;

  e.preventDefault();
  e.stopPropagation();

  if (!leftContainerRef.value) return;

  saveOriginalStyle();

  const rect = leftContainerRef.value.getBoundingClientRect();
  isDragging.value = true;
  dragStartPos.x = e.clientX;
  dragStartPos.y = e.clientY;
  elementStartPos.x = rect.left;
  elementStartPos.y = rect.top;

  leftContainerRef.value.style.zIndex = "1000";
  leftContainerRef.value.style.transition = "none";

  document.addEventListener("mousemove", handleMouseMove);
  document.addEventListener("mouseup", handleMouseUp);
};

// 处理鼠标移动
const handleMouseMove = (e) => {
  if (!isDragging.value || !leftContainerRef.value) return;

  const dx = e.clientX - dragStartPos.x;
  const dy = e.clientY - dragStartPos.y;

  const newX = elementStartPos.x + dx;
  const newY = elementStartPos.y + dy;

  leftContainerRef.value.style.position = "fixed";
  leftContainerRef.value.style.left = `${newX}px`;
  leftContainerRef.value.style.top = `${newY}px`;
};

// 处理鼠标抬起
const handleMouseUp = () => {
  isDragging.value = false;

  document.removeEventListener("mousemove", handleMouseMove);
  document.removeEventListener("mouseup", handleMouseUp);

  if (leftContainerRef.value) {
    const rect = leftContainerRef.value.getBoundingClientRect();
    emit("positionChange", {
      id: "draggable-left",
      x: rect.left,
      y: rect.top,
      width: rect.width,
      height: rect.height,
      position: "fixed",
    });
  }
};

onMounted(() => {
  applySavedLayout();
});

onBeforeUnmount(() => {
  document.removeEventListener("mousemove", handleMouseMove);
  document.removeEventListener("mouseup", handleMouseUp);
});
</script>

<style lang="scss" scoped>
.left {
  // flex: 1 0 0%;
  width: 50%;
  margin-right: 10px;
  transform: translateY(20px);
  &.hidden {
    display: none;
  }
  &.drag-enabled {
    cursor: move;
    user-select: none;
  }
  @media (max-width: 720px) {
    margin-right: 0;
    width: 100%;
  }
}
</style>
