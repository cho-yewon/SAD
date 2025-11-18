document.addEventListener('DOMContentLoaded', loadRequests);
const studentId = localStorage.getItem("studentId");

function loadRequests() {
    console.log('API 호출 시작: http://localhost:3000/api/get_subject_creation_requests');
    fetch('http://localhost:3000/api/get_subject_creation_requests', {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('요청 목록을 가져오는 중 오류가 발생했습니다.');
            }
            return response.json();
        })
        .then(data => {
            const requestListDiv = document.getElementById('request-list');
            if (data.length === 0) {
                requestListDiv.innerHTML = '<p>요청 목록이 없습니다.</p>';
                return;
            }

            let table = `<table>
                            <thead>
                                <tr>
                                    <th>요청 ID</th>
                                    <th>요청자</th>
                                    <th>요청 유형</th>
                                    <th>상태</th>
                                    <th>액션</th>
                                </tr>
                            </thead>
                            <tbody>`;

            data.forEach(request => {
                table += `<tr>
                            <td>${request.id}</td>
                            <td>${request.requester}</td>
                            <td>${request.subject_name}</td>
                            <td id="status-${request.id}">${request.status}</td>
                            <td>
                                <button class="btn" onclick="processRequest(${request.id}, 'approve')">승인</button>
                                <button class="btn btn-danger" onclick="processRequest(${request.id}, 'reject')">거부</button>
                            </td>
                          </tr>`;
            });

            table += `</tbody></table>`;
            requestListDiv.innerHTML = table;
        })
        .catch(error => {
            console.error('Error fetching requests:', error);
            const requestListDiv = document.getElementById('request-list');
            requestListDiv.innerHTML = '<p>요청이 없습니다.</p>';
        });
}


function processRequest(requestId, action) {
    const apiUrl = `http://localhost:3000/api/subject_requests/${requestId}/${action}`;
    fetch(apiUrl, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        }
    })
        .then(response => {
            if (!response.ok) {
                return response.text().then(errorText => {
                    throw new Error(errorText);
                });
            }
            return response.text();
        })
        .then(message => {
            alert(message);
            location.reload(); // 페이지 새로고침
        })
        .catch(error => {
            console.error(`Error processing request (${action}):`, error);
            alert(`오류: ${error.message}`);
        });
}

