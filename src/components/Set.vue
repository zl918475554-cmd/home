<template>
  <div class="setting">
    <el-collapse class="collapse" v-model="activeName" accordion>
      <el-collapse-item title="个性壁纸" name="1">
        <div class="bg-set">
          <el-radio-group v-model="coverType" text-color="#ffffff" @change="radioChange">
            <el-radio value="0" size="large" border>默认壁纸</el-radio>
            <el-radio value="1" size="large" border>每日一图</el-radio>
            <el-radio value="2" size="large" border>随机风景</el-radio>
            <el-radio value="3" size="large" border>随机动漫</el-radio>
          </el-radio-group>
        </div>
      </el-collapse-item>
      <el-collapse-item title="个性化调整" name="2">
        <div class="item">
          <span class="text">建站日期显示</span>
          <el-switch
            v-model="siteStartShow"
            inline-prompt
            :active-icon="CheckSmall"
            :inactive-icon="CloseSmall"
          />
        </div>
        <div class="item">
          <span class="text">音乐点击是否打开面板</span>
          <el-switch
            v-model="musicClick"
            inline-prompt
            :active-icon="CheckSmall"
            :inactive-icon="CloseSmall"
          />
        </div>
        <div class="item">
          <span class="text">底栏歌词显示</span>
          <el-switch
            v-model="playerLrcShow"
            inline-prompt
            :active-icon="CheckSmall"
            :inactive-icon="CloseSmall"
          />
        </div>
        <div class="item">
          <span class="text">底栏背景模糊</span>
          <el-switch
            v-model="footerBlur"
            inline-prompt
            :active-icon="CheckSmall"
            :inactive-icon="CloseSmall"
          />
        </div>
      </el-collapse-item>
      <el-collapse-item title="布局自定义" name="5">
        <div class="item">
          <span class="text">开启拖拽模式</span>
          <el-switch
            v-model="dragMode"
            inline-prompt
            :active-icon="CheckSmall"
            :inactive-icon="CloseSmall"
            @change="handleDragModeChange"
          />
        </div>
        <div class="item" v-if="presets.length > 0">
          <span class="text">已保存的布局</span>
          <div class="preset-list">
            <div
              v-for="preset in presets"
              :key="preset.id"
              class="preset-item"
            >
              <span class="preset-name">{{ preset.name }}</span>
              <div class="preset-actions">
                <el-button type="primary" size="small" @click="applyPreset(preset.id)">应用</el-button>
                <el-button type="danger" size="small" @click="deletePreset(preset.id)">删除</el-button>
              </div>
            </div>
          </div>
        </div>
        <div class="item">
          <span class="text">保存当前布局</span>
          <div class="save-preset">
            <el-input
              v-model="newPresetName"
              placeholder="输入布局名称"
              size="small"
              style="width: 150px; margin-right: 10px"
            />
            <el-button type="primary" size="small" @click="saveCurrentAsPreset">保存</el-button>
          </div>
        </div>
        <div class="item">
          <span class="text">重置布局</span>
          <el-button type="danger" size="small" @click="resetLayout">重置为默认</el-button>
        </div>
      </el-collapse-item>
      <el-collapse-item title="播放器配置" name="3">
        <div class="item">
          <span class="text">自动播放</span>
          <el-switch
            v-model="playerAutoplay"
            inline-prompt
            :active-icon="CheckSmall"
            :inactive-icon="CloseSmall"
          />
        </div>
        <div class="item">
          <span class="text">随机播放</span>
          <el-switch
            v-model="playerOrder"
            inline-prompt
            :active-icon="CheckSmall"
            :inactive-icon="CloseSmall"
            active-value="random"
            inactive-value="list"
          />
        </div>
        <div class="item">
          <span class="text">循环模式</span>
          <el-radio-group v-model="playerLoop" size="small" text-color="#FFFFFF">
            <el-radio value="all" border>列表</el-radio>
            <el-radio value="one" border>单曲</el-radio>
            <el-radio value="none" border>不循环</el-radio>
          </el-radio-group>
        </div>
      </el-collapse-item>
      <el-collapse-item title="其他设置" name="4">
        <div>设置内容待增加</div>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<script setup>
import { CheckSmall, CloseSmall, SuccessPicture } from "@icon-park/vue-next";
import { ElMessageBox } from "element-plus";
import { mainStore } from "@/store";
import { storeToRefs } from "pinia";
import { useLayoutManager } from "@/utils/draggable.js";

const store = mainStore();
const layoutManager = useLayoutManager();

const {
  coverType,
  siteStartShow,
  musicClick,
  playerLrcShow,
  footerBlur,
  playerAutoplay,
  playerOrder,
  playerLoop,
  dragMode,
} = storeToRefs(store);

// 默认选中项
const activeName = ref("1");

// 预设列表
const presets = ref([]);

// 新预设名称
const newPresetName = ref("");

// 壁纸切换
const radioChange = () => {
  ElMessage({
    message: "壁纸更换成功",
    icon: h(SuccessPicture, {
      theme: "filled",
      fill: "#efefef",
    }),
  });
};

// 拖拽模式切换
const handleDragModeChange = (val) => {
  store.toggleDragMode(val);
  ElMessage({
    message: val ? "拖拽模式已开启，返回主页可拖拽元素" : "拖拽模式已关闭",
    grouping: true,
    duration: 2000,
  });
};

// 加载预设列表
const loadPresets = () => {
  presets.value = layoutManager.getPresets();
  store.setLayoutPresets(presets.value);
};

// 保存当前布局为预设
const saveCurrentAsPreset = () => {
  const currentLayout = layoutManager.getCurrentLayout();
  if (!currentLayout || !currentLayout.elements || currentLayout.elements.length === 0) {
    ElMessage({
      message: "没有可保存的布局，请先拖拽调整位置并保存",
      grouping: true,
      duration: 2000,
    });
    return;
  }

  const name = newPresetName.value.trim() || `布局 ${presets.value.length + 1}`;
  layoutManager.savePreset(name, currentLayout.elements);
  loadPresets();
  newPresetName.value = "";

  ElMessage({
    message: "布局已保存",
    grouping: true,
    duration: 2000,
  });
};

// 应用预设
const applyPreset = (presetId) => {
  const success = layoutManager.applyPreset(presetId);
  if (success) {
    const savedLayout = layoutManager.getCurrentLayout();
    store.setLayoutConfig(savedLayout);
    ElMessage({
      message: "布局已应用，请刷新页面",
      grouping: true,
      duration: 2000,
    });
  } else {
    ElMessage({
      message: "布局应用失败",
      grouping: true,
      duration: 2000,
    });
  }
};

// 删除预设
const deletePreset = (presetId) => {
  ElMessageBox.confirm("确定要删除这个布局吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(() => {
      layoutManager.deletePreset(presetId);
      loadPresets();
      ElMessage({
        message: "布局已删除",
        grouping: true,
        duration: 2000,
      });
    })
    .catch(() => {});
};

// 重置布局
const resetLayout = () => {
  ElMessageBox.confirm("确定要重置布局为默认吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(() => {
      layoutManager.resetLayout();
      store.setLayoutConfig(null);
      store.toggleDragMode(false);
      ElMessage({
        message: "布局已重置，请刷新页面",
        grouping: true,
        duration: 2000,
      });
    })
    .catch(() => {});
};

onMounted(() => {
  loadPresets();
});
</script>

<style lang="scss" scoped>
.setting {
  .collapse {
    border-radius: 8px;
    --el-collapse-content-bg-color: #ffffff10;
    border-color: transparent;
    overflow: hidden;

    :deep(.el-collapse-item__header) {
      background-color: #ffffff30;
      color: #fff;
      font-size: 15px;
      padding-left: 18px;
      border-color: transparent;
    }

    :deep(.el-collapse-item__wrap) {
      border-color: transparent;

      .el-collapse-item__content {
        padding: 20px;
        .item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          font-size: 14px;
          margin-bottom: 16px;
          &:last-child {
            margin-bottom: 0;
          }
          .el-switch__core {
            border-color: transparent;
            background-color: #ffffff30;
          }
          .el-radio-group {
            .el-radio {
              margin: 2px 10px 2px 0;
              border-radius: 5px;

              &:last-child {
                margin-right: 0;
              }
            }
          }
          .preset-list {
            width: 100%;
            margin-top: 10px;
            .preset-item {
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding: 10px;
              margin-bottom: 8px;
              background: #ffffff10;
              border-radius: 6px;
              &:last-child {
                margin-bottom: 0;
              }
              .preset-name {
                color: #fff;
              }
              .preset-actions {
                display: flex;
                gap: 8px;
              }
            }
          }
          .save-preset {
            display: flex;
            align-items: center;
          }
        }
        .el-radio-group {
          justify-content: space-between;

          .el-radio {
            margin: 10px 16px;
            background: #ffffff26;
            border: 2px solid transparent;
            border-radius: 8px;

            .el-radio__label {
              color: #fff;
            }

            .el-radio__inner {
              background: #ffffff06 !important;
              border: 2px solid #eeeeee !important;
            }

            &.is-checked {
              background: #ffffff06 !important;
              border: 2px solid #eeeeee !important;
            }

            .is-checked {
              .el-radio__inner {
                background-color: #ffffff30 !important;
                border-color: #fff !important;
              }

              & + .el-radio__label {
                color: #fff !important;
              }
            }
          }
        }
      }
    }
  }
}
</style>
