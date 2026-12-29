using System.ComponentModel.DataAnnotations;

namespace LibraryDesk.Models
{
    public class Book
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "Enter the title"), StringLength(150)]
        public string Title { get; set; } = "";

        [Required(ErrorMessage = "Enter the author"), StringLength(100)]
        public string Author { get; set; } = "";

        [Required(ErrorMessage = "Select a category")]
        public string Category_Code { get; set; } = "";

        public string? Category_Name { get; set; }

        [Range(0, 10000, ErrorMessage = "Copies must be 0 to 10000")]
        public int Copies { get; set; }

        public int Available { get; set; }
    }
}