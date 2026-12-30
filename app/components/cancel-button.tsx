import CancelIcon from "@mui/icons-material/Cancel";

export default function CancelButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-w-0 flex-1 cursor-pointer rounded-[10px] border-2 border-[#e2cf9c] bg-[#fff4d6] p-[10px] min-[700px]:p-4"
    >
      <CancelIcon
        fontSize="small"
        className="mr-1 align-middle"
        aria-hidden="true"
      />
      Annulla
    </button>
  );
}
