export const useModuleShow = () => {
  const showModuleIndex = useState<number>("showModuleIndex", () => 0);

  const getShowModuleIndex = (index: number) => {
    showModuleIndex.value = index;
  };

  return {
    showModuleIndex,
    getShowModuleIndex,
  };
};
