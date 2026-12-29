using System.Data;
using LibraryDesk.Infra;
using LibraryDesk.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;

namespace LibraryDesk.Controllers
{
    public class BookController : Controller
    {
        private readonly DataContext _db;

        public BookController(DataContext db) => _db = db;

        public IActionResult Index()
        {
            DataTable dt = _db.GetData("dbo.usp_Book_Get");

            List<Book> list = (from DataRow dr in dt.Rows
                               select new Book
                               {
                                   Id = (int)dr["Id"],
                                   Title = (string)dr["Title"],
                                   Author = (string)dr["Author"],
                                   Category_Code = dr["Category_Code"].ToString()!,
                                   Category_Name = dr["Category_Name"].ToString(),
                                   Copies = (int)dr["Copies"],
                                   Available = (int)dr["Available"]
                               }).ToList();

            return View(list);
        }

        private List<SelectListItem> CategoryList()
        {
            DataTable dt = _db.GetData("dbo.SP_Lov_Combo",
                DataContext.Param("@Lov_Column", "CATEGORY"));

            return (from DataRow dr in dt.Rows
                    select new SelectListItem
                    {
                        Value = (string)dr["Lov_Code"],
                        Text = (string)dr["Lov_Desc"]
                    }).ToList();
        }



        public IActionResult AddEdit_Partial(int id = 0)
        {
            Book book = new Book();

            if (id > 0)
            {
                DataTable dt = _db.GetData("dbo.usp_Book_Get", DataContext.Param("@Id", id));
                if (dt.Rows.Count == 0) return NotFound();

                DataRow dr = dt.Rows[0];
                book.Id = (int)dr["Id"];
                book.Title = (string)dr["Title"];
                book.Author = (string)dr["Author"];
                book.Category_Code = dr["Category_Code"].ToString()!;
                book.Copies = (int)dr["Copies"];
            }

            ViewBag.CategoryList = CategoryList();
            return PartialView("_AddEdit_Partial", book);
        }

        [HttpPost, ValidateAntiForgeryToken]
        public IActionResult Save(Book dataModel)
        {
            if (!ModelState.IsValid)
            {
                string error = ModelState.Values.SelectMany(v => v.Errors).First().ErrorMessage;
                return Json(new { success = false, message = error });
            }

            var (success, message) = _db.Insert_Update_Del_RET("dbo.usp_Book_Save",
                DataContext.Param("@Id", dataModel.Id),
                DataContext.Param("@Title", dataModel.Title),
                DataContext.Param("@Author", dataModel.Author),
                DataContext.Param("@Category_Code", dataModel.Category_Code),
                DataContext.Param("@Copies", dataModel.Copies),
                DataContext.Param("@Action", dataModel.Id == 0 ? "ADD" : "EDIT"),
                DataContext.Param("@Operated_By", "admin"));

            return Json(new { success, message });
        }

        [HttpPost, ValidateAntiForgeryToken]
        public IActionResult Delete(int id)
        {
            var (success, message) = _db.Insert_Update_Del_RET("dbo.usp_Book_Save",
                DataContext.Param("@Id", id),
                DataContext.Param("@Action", "DELETE"));

            return Json(new { success, message });
        }
    }
}