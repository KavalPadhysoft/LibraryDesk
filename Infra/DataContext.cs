using System.Data;
using LibraryDesk.Models;
using Microsoft.Data.SqlClient;

namespace LibraryDesk.Infra
{
    public class DataContext
    {
        private readonly string _connectionString;
        private readonly ILogger<DataContext> _logger;

        public DataContext(IConfiguration config, ILogger<DataContext> logger)
        {
            _connectionString = config.GetConnectionString("librarycon")!;
            _logger = logger;
        }

        public static SqlParameter Param(string name, object? value)
            => new SqlParameter(name, value ?? DBNull.Value);

        // for SELECT
        public DataTable GetData(string sp, params SqlParameter[] spCol)
        {
            using var con = new SqlConnection(_connectionString);
            using var cmd = new SqlCommand(sp, con);
            using var adp = new SqlDataAdapter(cmd);
            cmd.CommandType = CommandType.StoredProcedure;
            cmd.Parameters.AddRange(spCol);
            var dt = new DataTable();
            adp.Fill(dt);
            return dt;
        }

        // for dropdowns
        public List<LovMaster> SP_LOV_Get(string lovColumn)
        {
            DataTable dt = GetData("dbo.SP_Lov_Combo", Param("@Lov_Column", lovColumn));
            return (from DataRow dr in dt.Rows
                    select new LovMaster
                    {
                        LovColumn = lovColumn,
                        LovCode = (string)dr["Lov_Code"],
                        LovDesc = (string)dr["Lov_Desc"]
                    }).ToList();
        }

        // for INSERT, UPDATE, DELETE
        public (bool Success, string Message) Insert_Update_Del_RET(string sp, params SqlParameter[] spCol)
        {
            try
            {
                using var con = new SqlConnection(_connectionString);
                using var cmd = new SqlCommand(sp, con);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddRange(spCol);
                var success = cmd.Parameters.Add("@Success", SqlDbType.Bit);
                success.Direction = ParameterDirection.Output;
                var response = cmd.Parameters.Add("@Response", SqlDbType.NVarChar, 200);
                response.Direction = ParameterDirection.Output;
                con.Open();
                cmd.ExecuteNonQuery();
                return ((bool)success.Value, response.Value.ToString()!);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "{Procedure} failed", sp);
                return (false, "Something went wrong");
            }
        }
    }
}