namespace LibraryDesk.Models
{
    public class LovMaster
    {
        public string LovColumn { get; set; } = "";
        public string LovCode { get; set; } = "";
        public string LovDesc { get; set; } = "";
        public int? DisplaySeqNo { get; set; }
        public bool? Status { get; set; }
        public string? CreatedBy { get; set; }
        public DateTime? CreatedDate { get; set; }
        public string? ModifiedBy { get; set; }
        public DateTime? ModifiedDate { get; set; }
    }
}