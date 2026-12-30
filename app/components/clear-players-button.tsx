import DeleteIcon from "@mui/icons-material/Delete";

export default function ClearPlayersButton({
  onClick,
}: {
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-w-0 flex-1 cursor-pointer rounded-[10px] border-2 border-[#e2cf9c] bg-[#fff4d6] p-[10px] min-[700px]:p-4"
    >
      <DeleteIcon
        fontSize="small"
        className="mr-1 align-middle"
        aria-hidden="true"
      />
      Cancella tutto
    </button>
  );
}
