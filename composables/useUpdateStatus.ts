export const useUpdateStatus = () => {
  const updateStatus = useState<{
    progressUpdate: boolean;
  }>("updateStatus", () => ({
    progressUpdate: false,
  }));

  const setProgersssUpdateStatus = (value: boolean) => {
    updateStatus.value.progressUpdate = value;
  };

  return {
    updateStatus,
    setProgersssUpdateStatus,
  };
};
