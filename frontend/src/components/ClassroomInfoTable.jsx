const light_grey = '#3C3C3C';
const dark_grey = '#2D2D2D';
const ClassroomInfoTable = ({data}) => {
    return (
        <div>
            <table className="table">
                <thead>
                    <tr>
                        <th bgcolor = {light_grey}>ID</th>
                        <th bgcolor = {dark_grey}>Name</th>
                        <th bgcolor = {light_grey}>Distinct Responses</th>
                        <th bgcolor = {dark_grey}>Total Responses</th>
                        <th bgcolor = {light_grey}>% Correct Distinct</th>
                        <th bgcolor = {dark_grey}>% Correct Total</th>
                        <th bgcolor = {light_grey}>Avg Response Time (s)</th>
                    </tr>
                </thead>
                <tbody>
                    {
                    data.map((item, index) => (
                        <tr key = {index}>
                            <td bgcolor = {light_grey}>{item.ID}</td>
                            <td bgcolor = {dark_grey}>{item.Name}</td>
                            <td bgcolor = {light_grey}>{item.TotalQuestion}</td>
                            <td bgcolor = {dark_grey}>{item.TotalAttempt}</td>
                            <td bgcolor = {light_grey}>{item.pcntPassedQuestion}</td>
                            <td bgcolor = {dark_grey}>{item.pcntPassedAttempt}</td>
                            <td bgcolor = {light_grey}>{item.avgResponseTime}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ClassroomInfoTable