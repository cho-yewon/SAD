function searchUserByName() {
    const name = document.getElementById('search-name').value;

    fetch(`http://localhost:3000/api/users?name=${name}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    })
        .then(response => response.json())
        .then(data => {
            let resultDiv = document.getElementById('search-results');
            resultDiv.innerHTML = '';

            if (data.length > 0) {
                let table = document.createElement('table');
                let thead = document.createElement('thead');
                let tbody = document.createElement('tbody');

                // Table headers
                thead.innerHTML = `
                    <tr>
                        <th>ID</th>
                        <th>이름</th>
                        <th>역할</th>
                        <th>이메일</th>
                        <th>액션</th>
                    </tr>
                `;
                table.appendChild(thead);

                // Table rows
                data.forEach(user => {
                    let row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${user.id}</td>
                        <td><span id="username-${user.id}">${user.username}</span></td>
                        <td><span id="role-${user.id}">${user.role}</span></td>
                        <td><span id="email-${user.id}">${user.email}</span></td>
                        <td>
                            <div class="action-buttons" id="buttons-${user.id}">
                                <button class="edit-button" onclick="editUser(${user.id})">수정</button>
                                <button class="delete-button" onclick="deleteUser(${user.id})">삭제</button>
                            </div>
                        </td>
                    `;
                    tbody.appendChild(row);
                });

                table.appendChild(tbody);
                resultDiv.appendChild(table);
            } else {
                resultDiv.textContent = '검색 결과가 없습니다.';
            }
        })
        .catch(error => {
            console.error('Error:', error);
        });
}

function editUser(userId) {
    // 텍스트 필드로 변경
    const usernameSpan = document.getElementById(`username-${userId}`);
    const roleSpan = document.getElementById(`role-${userId}`);
    const emailSpan = document.getElementById(`email-${userId}`);

    const username = usernameSpan.innerText;
    const role = roleSpan.innerText;
    const email = emailSpan.innerText;

    usernameSpan.outerHTML = `<input type="text" id="username-${userId}" value="${username}">`;
    roleSpan.outerHTML = `<select id="role-${userId}">
                            <option value="student" ${role === 'student' ? 'selected' : ''}>student</option>
                            <option value="teacher" ${role === 'teacher' ? 'selected' : ''}>teacher</option>
                          </select>`;
    emailSpan.outerHTML = `<input type="text" id="email-${userId}" value="${email}">`;

    // 버튼 변경 (저장/취소)
    const buttonsDiv = document.getElementById(`buttons-${userId}`);
    buttonsDiv.innerHTML = `
        <button class="save-button" onclick="saveUser(${userId})">저장</button>
        <button class="cancel-button" onclick="cancelEdit(${userId}, '${username}', '${role}', '${email}')">취소</button>
    `;
}


function saveUser(userId) {
    const usernameInput = document.getElementById(`username-${userId}`);
    const roleInput = document.getElementById(`role-${userId}`);
    const emailInput = document.getElementById(`email-${userId}`);

    if (!usernameInput || !roleInput || !emailInput) {
        alert('수정할 데이터를 찾을 수 없습니다.');
        return;
    }

    const username = usernameInput.value;
    const role = roleInput.value;
    const email = emailInput.value;

    fetch(`http://localhost:3000/api/users/${userId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, role, email })
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('수정 중 오류가 발생했습니다.');
            }
            alert('사용자 정보가 성공적으로 수정되었습니다.');
            searchUserByName(); // 수정 후 다시 검색 결과 갱신
        })
        .catch(error => {
            console.error('Error:', error);
            alert('사용자 정보를 수정하는 중 오류가 발생했습니다.');
        });
}

function cancelEdit(userId, username, role, email) {
    // 원래 값으로 되돌리기
    document.getElementById(`username-${userId}`).outerHTML = `<span id="username-${userId}">${username}</span>`;
    document.getElementById(`role-${userId}`).outerHTML = `<span id="role-${userId}">${role}</span>`;
    document.getElementById(`email-${userId}`).outerHTML = `<span id="email-${userId}">${email}</span>`;

    // 버튼 변경 (수정/삭제)
    const buttonsDiv = document.getElementById(`buttons-${userId}`);
    buttonsDiv.innerHTML = `
        <button class="edit-button" onclick="editUser(${userId})">수정</button>
        <button class="delete-button" onclick="deleteUser(${userId})">삭제</button>
    `;
}

function deleteUser(userId) {
    if (confirm(`사용자 ID ${userId}를 정말 삭제하시겠습니까?`)) {
        fetch(`http://localhost:3000/api/users/${userId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error('삭제 중 오류가 발생했습니다.');
                }
                alert('사용자가 성공적으로 삭제되었습니다.');
                searchUserByName(); // 삭제 후 다시 검색 결과 갱신
            })
            .catch(error => {
                console.error('Error:', error);
                alert('사용자를 삭제하는 중 오류가 발생했습니다.');
            });
    }
}
