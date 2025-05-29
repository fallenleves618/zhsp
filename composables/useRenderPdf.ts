import { getDocument } from "pdfjs-dist";
// @ts-ignore
import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";
// @ts-ignore
// import { useSnackbar } from "#imports";
const { $toast } = useNuxtApp();
import type { RuntimeConfig } from "nuxt/schema";
// @ts-ignore
// import debounce from "lodash.debounce";

// 获取pdf文件的url
const getPdfUrl = (baseUrl: string, caseId: string, pageNum: number) =>
  `${baseUrl}/run-all/get-file?id=${caseId}&step=1.1&file_key=file_names&file_name=${pageNum}.pdf`;

interface RenderPdfOptions {
  caseId: string;
  totalPages: Ref<number>;
  runtimeConfig: RuntimeConfig;
  containerRef: Ref<HTMLDivElement | undefined>;
  onPageLoad?: (pageNum: number) => void;
}

/**
 * PDF渲染相关的组合式函数
 *
 * 主要功能:
 * - 按需加载和渲染PDF页面
 * - 管理页面可见性和渲染状态 (可扩展虚拟滚动)
 *
 */
export function useRenderPdf(options: RenderPdfOptions) {
  const { caseId, totalPages, runtimeConfig, containerRef, onPageLoad } =
    options;

  const pageVisibility = ref<boolean[]>(
    new Array(totalPages.value).fill(false),
  ); // 页面可见性，用于实现虚拟滚动
  const isPageRendered = ref<boolean[]>(
    new Array(totalPages.value).fill(false),
  ); // 判断页面是否渲染
  const pageHeights = ref<Array<number>>([0]);
  const currentPage = ref<number>(1);
  // const { showSnackbar } = useSnackbar();
  const { $toast } = useNuxtApp();

  // 获取单页PDF文档
  const getPdfDocument = async (pageNum: number): Promise<PDFDocumentProxy> => {
    const pdf = await getDocument({
      url: getPdfUrl(
        runtimeConfig.public.commonAlgorithmEndUrl,
        caseId,
        pageNum,
      ),
      disableFontFace: true,
      fontExtraProperties: true,
      cMapUrl: `${runtimeConfig.app.baseURL}pdfjs/cmaps/`,
      useSystemFonts: true,
    }).promise;

    return pdf;
  };

  // 渲染单个页面
  const renderPage = async (pageNum: number) => {
    // console.log("beginRenderPage", pageNum);
    if (isPageRendered.value[pageNum]) return;
    try {
      isPageRendered.value[pageNum] = true;
      const pdf = await getPdfDocument(pageNum);
      const page = await pdf.getPage(1);
      const containerWidth = containerRef.value?.clientWidth;
      if (!containerWidth) return;

      // 获取该 pdf 页面对应的 canvas
      const canvas = document.getElementById(
        `canvas-${pageNum.toString()}`,
      ) as HTMLCanvasElement;
      // console.log("canvas", canvas);
      if (!canvas) return;

      // 获取该 pdf 页面的缩放视图
      const viewportPDF = page.getViewport({ scale: 1 });
      const scale = (containerWidth - 10) / viewportPDF.width;
      const viewport = page.getViewport({ scale });
      pageHeights.value[pageNum] = viewport.height; // 记录该页面的高度，以便调整占位符

      // 调整 canvas 宽高并渲染
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const context = canvas.getContext("2d");

      if (context) {
        await page.render({ canvasContext: context, viewport }).promise;
        onPageLoad?.(pageNum);
      }

      // 释放资源
      page.cleanup();
      pdf.destroy();
      // console.log("finish Renge", pageNum);
    } catch (error) {
      console.error(`Error rendering page ${pageNum}:`, error);
    }
  };

  const scrollTo = (pageId: number) => {
    const canvas = document.getElementById(`canvas-${pageId.toString()}`);
    if (containerRef.value && canvas) {
      const y =
        canvas.getBoundingClientRect().top -
        containerRef.value.getBoundingClientRect().top +
        containerRef.value.scrollTop +
        10;
      containerRef.value.scrollTo({
        top: y,
        behavior: "smooth",
      });
    } else if (!canvas) {
      // showSnackbar({
      //   message: "pdf正在加载中",
      //   type: "info",
      // });
      $toast.info("pdf正在加载中", {
        autoClose: 2000,
      });
      return;
    }
  };

  // 处理页面插入
  const handlePageIntersection = _Debounce(
    (pageNum: number) => {
      // console.log("handlePageIntersection:", pageNum);
      // console.log("totalPages", totalPages.value);
      // 更新当前页
      currentPage.value = pageNum;
      const newPageVisibility = Array(totalPages.value).fill(false);
      // 将插入页面及上下两页设置为可见并渲染
      const pageLoadingOffset: number = 2;
      renderPage(pageNum);
      for (
        let i = Math.max(0, pageNum - pageLoadingOffset);
        i <= Math.min(totalPages.value - 1, pageNum + pageLoadingOffset);
        i++
      ) {
        newPageVisibility[i] = true;
        renderPage(i);
      }
      pageVisibility.value = newPageVisibility;
    },
    200,
    {
      trailing: true,
      leading: true,
    },
  );

  // 设置滚动监听
  const { setupObserver } = useIntersectionObserver({
    containerRef,
    onIntersect: handlePageIntersection,
  });

  watch(totalPages, async () => {
    await nextTick();
    setupObserver(totalPages.value);
  });

  // 初始化渲染
  const initRender = async () => {
    // 渲染第一页
    // console.log("initRender:", 0);
    await renderPage(0);
    // 获取第一页高度作为占位符
    const initHeight = pageHeights.value[0];
    // console.log("initHeight:", initHeight);
    pageHeights.value = Array(totalPages.value).fill(initHeight);
  };

  onMounted(async () => {
    await initRender();
    setupObserver(totalPages.value);
  });

  return {
    currentPage,
    pageVisibility,
    pageHeights,
    initRender,
    renderPage,
    scrollTo,
  };
}
const useIntersectionObserver = (options: {
  containerRef: Ref<HTMLElement | undefined>;
  onIntersect: (pageNum: number) => void;
}) => {
  const { containerRef, onIntersect } = options;

  // console.log("containerRef", containerRef);
  // console.log("onIntersect", onIntersect);
  const observer = ref<IntersectionObserver | null>(null);

  const setupObserver = (totalPages: number) => {
    if (!containerRef.value) {
      console.warn("containerRef.value为空");
      return;
    }
    // console.log("observer", observer.value);

    if (observer.value) {
      observer.value.disconnect();
    }

    observer.value = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const pageNum = parseInt(
              entry.target.id.replace("placeholder-", ""),
            );
            // console.log('entry')
            onIntersect(pageNum);
          }
        });
        // console.log("entries", entries);
      },
      {
        root: containerRef.value,
        rootMargin: "0px",
        threshold: 0.4,
      },
    );

    // 观察所有页面元素
    for (let i = 0; i < totalPages; i++) {
      const element = document.getElementById(`placeholder-${i.toString()}`);
      if (element) {
        observer.value.observe(element);
      } else {
        throw new Error(
          `插入监听器初始化失败:placeholder-${i.toString()}找不到`,
        );
      }
    }
    console.log("监听器初始化成功");
  };

  onBeforeUnmount(() => {
    if (observer.value) {
      observer.value.disconnect();
    }
  });

  return {
    setupObserver,
  };
};
