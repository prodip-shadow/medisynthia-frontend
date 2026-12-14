import Swal from "sweetalert2";

/**
 * Show a consistent SweetAlert2 confirmation dialog across the storefront.
 */
export const confirmAction = async ({
  title = "Are you sure?",
  text = "",
  confirmButtonText = "Yes, confirm",
  cancelButtonText = "Cancel",
  confirmButtonColor = "#dc2626",
  icon = "warning",
} = {}) => {
  const result = await Swal.fire({
    title,
    text,
    icon,
    showCancelButton: true,
    confirmButtonColor,
    cancelButtonColor: "#6b7280",
    confirmButtonText,
    cancelButtonText,
    reverseButtons: true,
    focusCancel: true,
    customClass: {
      popup: "rounded-[16px] border border-[#111827]/10 shadow-xl",
      confirmButton: "rounded-[8px] px-4 py-2 text-sm font-medium",
      cancelButton: "rounded-[8px] px-4 py-2 text-sm font-medium",
    },
  });

  return result.isConfirmed;
};
