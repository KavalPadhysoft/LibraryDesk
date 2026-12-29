using System.Data;
using LibraryDesk.Infra;
using LibraryDesk.Models;
using Microsoft.AspNetCore.Mvc;

namespace LibraryDesk.Controllers
{
    public class MemberController : Controller
    {
        private readonly DataContext _db;

        public MemberController(DataContext db) => _db = db;

        private List<Member> BindList(int? id = null)
        {
            DataTable dt = _db.GetData("dbo.usp_Member_Get", DataContext.Param("@Id", id));

            return (from DataRow dr in dt.Rows
                    select new Member
                    {
                        Id = (int)dr["Id"],
                        Name = (string)dr["Name"],
                        Phone = (string)dr["Phone"],
                        Email = dr["Email"].ToString(),
                        Address = dr["Address"].ToString()
                    }).ToList();
        }

        public IActionResult Index() => View(BindList());

        public IActionResult AddEdit_Partial(int id = 0)
        {
            Member? member = id == 0 ? new Member() : BindList(id).FirstOrDefault();
            if (member == null) return NotFound();
            return PartialView("_AddEdit_Partial", member);
        }

        [HttpPost, ValidateAntiForgeryToken]
        public IActionResult Save(Member dataModel)
        {
            if (!ModelState.IsValid)
            {
                string error = ModelState.Values.SelectMany(v => v.Errors).First().ErrorMessage;
                return Json(new { success = false, message = error });
            }

            var (success, message) = _db.Insert_Update_Del_RET("dbo.usp_Member_Save",
                DataContext.Param("@Id", dataModel.Id),
                DataContext.Param("@Name", dataModel.Name),
                DataContext.Param("@Phone", dataModel.Phone),
                DataContext.Param("@Email", dataModel.Email),
                DataContext.Param("@Address", dataModel.Address),
                DataContext.Param("@Action", dataModel.Id == 0 ? "ADD" : "EDIT"),
                DataContext.Param("@Operated_By", "admin"));

            return Json(new { success, message });
        }

        [HttpPost, ValidateAntiForgeryToken]
        public IActionResult Delete(int id)
        {
            var (success, message) = _db.Insert_Update_Del_RET("dbo.usp_Member_Save",
                DataContext.Param("@Id", id),
                DataContext.Param("@Action", "DELETE"));

            return Json(new { success, message });
        }
    }
}