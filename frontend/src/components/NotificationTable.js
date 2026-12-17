function NotificationTable({
    notifications,
    onRead,
    onDelete
}) {

    return (

        <div
            style={{
                overflowX:
                    "auto"
            }}
        >

            <table>

                <thead>

                <tr>

                    <th>ID</th>
                    <th>Title</th>
                    <th>Message</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>

                </tr>

                </thead>

                <tbody>

                {
                    notifications
                        .length === 0 ?

                        (
                            <tr>

                                <td
                                    colSpan="6"
                                >
                                    No
                                    Notifications
                                </td>

                            </tr>
                        )

                        :

                        notifications
                            .map(
                                (
                                    notification
                                ) => (

                                    <tr
                                        key={
                                            notification.id
                                        }
                                    >

                                        <td>
                                            #
                                            {
                                                notification.id
                                            }
                                        </td>

                                        <td>

                                            <span
                                                style={{
                                                    color:
                                                        notification.title
                                                            .includes(
                                                                "Red Flag"
                                                            )
                                                            ? "red"
                                                            : "black"
                                                }}
                                            >
                                                {
                                                    notification.title
                                                }
                                            </span>

                                        </td>

                                        <td>
                                            {
                                                notification.message
                                            }
                                        </td>

                                        <td>
                                            {
                                                notification.notificationDate
                                            }
                                        </td>

                                        <td>

                                            <span>

                                                {
                                                    notification.status
                                                }

                                            </span>

                                        </td>

                                        <td
                                            style={{
                                                display:
                                                    "flex",
                                                gap: "8px"
                                            }}
                                        >

                                            {
                                                notification.status !==
                                                "READ" && (

                                                    <button
                                                        onClick={() =>
                                                            onRead(
                                                                notification.id
                                                            )
                                                        }
                                                    >
                                                        Mark
                                                        Read
                                                    </button>
                                                )
                                            }

                                            <button
                                                onClick={() =>
                                                    onDelete(
                                                        notification.id
                                                    )
                                                }
                                            >
                                                Delete
                                            </button>

                                        </td>

                                    </tr>
                                )
                            )
                }

                </tbody>

            </table>

        </div>
    );
}

export default NotificationTable;