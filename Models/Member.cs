using System.ComponentModel.DataAnnotations;

namespace LibraryDesk.Models
{
    public class Member
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "Enter the name"), StringLength(100)]
        public string Name { get; set; } = "";

        [Required(ErrorMessage = "Enter the phone"), StringLength(10)]
        public string Phone { get; set; } = "";

        [EmailAddress(ErrorMessage = "Enter a valid email"), StringLength(150)]
        public string? Email { get; set; }

        [StringLength(300)]
        public string? Address { get; set; }
    }
}