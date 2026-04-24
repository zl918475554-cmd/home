<template>
  <div
    ref="rightContainerRef"
    :class="[store.mobileOpenState ? 'right' : 'right hidden', { 'drag-enabled': dragMode }]"
    :id="dragMode ? 'draggable-right' : undefined"
    @mousedown="handleContainerMouseDown"
  >
    <!-- 移动端 Logo -->
    <div class="logo text-hidden" @click="store.mobileFuncState = !store.mobileFuncState">
      <span class="bg">{{ siteUrl[0] }}</span>
      <span class="sm">.{{ siteUrl[1] }}</span>
    </div>
    <!-- 功能区 -->
    <Func />
    <!-- 网站链接 -->
    <Link />
  </div>
</template>

<script setup>
import { mainStore } from "@/store";
import Func from "@/views/Func/index.vue";
import Link from "@/components/Links.vue";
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

const rightContainerRef = ref(null);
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

// 站点链接
const siteUrl = computed(() => {
  const url = import.meta.env.VITE_SITE_URL;
  if (!url) return "imsyy.top".split(".");
  // 判断协议前缀
  if (url.startsWith("http://") || url.startsWith("https://")) {
    const urlFormat = url.replace(/^(https?:\/\/)/, "");
    return urlFormat.split(".");
  }
  return url.split(".");
});

// 保存原始样式
const saveOriginalStyle = () => {
  if (!rightContainerRef.value) return;
  const style = window.getComputedStyle(rightContainerRef.value);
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

  const elementData = savedLayout.elements.find((el) => el.id === "draggable-right");
  if (elementData && rightContainerRef.value) {
    nextTick(() => {
      if (rightContainerRef.value) {
        rightContainerRef.value.style.position = "fixed";
        rightContainerRef.value.style.left = `${elementData.x}px`;
        rightContainerRef.value.style.top = `${elementData.y}px`;
        rightContainerRef.value.style.width = elementData.width ? `${elementData.width}px` : "50%";
        rightContainerRef.value.style.zIndex = "100";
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

  if (!rightContainerRef.value) return;

  saveOriginalStyle();

  const rect = rightContainerRef.value.getBoundingClientRect();
  isDragging.value = true;
  dragStartPos.x = e.clientX;
  dragStartPos.y = e.clientY;
  elementStartPos.x = rect.left;
  elementStartPos.y = rect.top;

  rightContainerRef.value.style.zIndex = "1000";
  rightContainerRef.value.style.transition = "none";

  document.addEventListener("mousemove", handleMouseMove);
  document.addEventListener("mouseup", handleMouseUp);
};

// 处理鼠标移动
const handleMouseMove = (e) => {
  if (!isDragging.value || !rightContainerRef.value) return;

  const dx = e.clientX - dragStartPos.x;
  const dy = e.clientY - dragStartPos.y;

  const newX = elementStartPos.x + dx;
  const newY = elementStartPos.y + dy;

  rightContainerRef.value.style.position = "fixed";
  rightContainerRef.value.style.left = `${newX}px`;
  rightContainerRef.value.style.top = `${newY}px`;
};

// 处理鼠标抬起
const handleMouseUp = () => {
  isDragging.value = false;

  document.removeEventListener("mousemove", handleMouseMove);
  document.removeEventListener("mouseup", handleMouseUp);

  if (rightContainerRef.value) {
    const rect = rightContainerRef.value.getBoundingClientRect();
    emit("positionChange", {
      id: "draggable-right",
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
.right {
  // flex: 1 0 0%;
  width: 50%;
  margin-left: 0.75rem;
  &.drag-enabled {
    cursor: move;
    user-select: none;
  }
  .logo {
    width: 100%;
    font-family: "Pacifico-Regular";
    font-size: 2.25rem;
    position: fixed;
    top: 6%;
    left: 0;
    text-align: center;
    transition: transform 0.3s;
    animation: fade 0.5s;
    &:active {
      transform: scale(0.95);
    }
    @media (min-width: 721px) {
      display: none;
    }
    @media (max-height: 720px) {
      width: calc(100% + 6px);
      top: 43.26px; // 721px * 0.06
    }
    @media (max-width: 390px) {
        width: 391px;
    }
  }
  @media (max-width: 720px) {
    margin-left: 0;
    width: 100%;
    &.hidden {
      display: none;
    }
  }
}
</style>
