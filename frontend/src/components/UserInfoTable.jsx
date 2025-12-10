import "./UserInfoTable.css";

const UserInfoTable = ({data}) => {
    return (
        <div>
            <table className="table-user-info">
                <thead>
                    <tr>
                        <th>Username</th>
                        <th>Role</th>
                        <th>Class</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map((item, index) => (
                        <tr key = {index}>
                            <td>{item.Username}</td>
                            <td>{item.Role}</td>
                            <td>{item.ClassroomID}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default UserInfoTable