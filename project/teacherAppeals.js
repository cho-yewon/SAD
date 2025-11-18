document.addEventListener('DOMContentLoaded', () => {
    const subjectSelect = document.getElementById('subjectSelect');
    const appealsTableBody = document.getElementById('appealsTableBody');

    // 과목 목록 불러오기
    async function loadSubjects() {
        try {
            // 로그인한 교사 ID 가져오기 (예: localStorage에서)
            const teacherId = 1;
            if (!teacherId) throw new Error('로그인 정보가 없습니다.');
    
            const response = await fetch(`/api/my-subjects?teacher_id=${teacherId}`);
            if (!response.ok) throw new Error('과목 데이터를 가져오는 데 실패했습니다.');
    
            const subjects = await response.json();
            subjectSelect.innerHTML = '<option value="" disabled selected>과목을 선택하세요</option>';
            subjects.forEach(subject => {
                const option = document.createElement('option');
                option.value = subject.subject_id;
                option.textContent = subject.name;
                subjectSelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading teacher subjects:', error);
        }
    }
    
    // 이의신청 목록 불러오기
    async function loadAppeals(subjectId) {
        try {
            const response = await fetch(`/api/attendance/appeals/by-subject?subject_id=${subjectId}`);
            if (!response.ok) throw new Error('이의 신청 데이터를 가져오는 데 실패했습니다.');

            const appeals = await response.json();
            appealsTableBody.innerHTML = '';

            if (appeals.length === 0) {
                appealsTableBody.innerHTML = '<tr><td colspan="6">이의 신청 데이터가 없습니다.</td></tr>';
                return;
            }

            appeals.forEach(appeal => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${appeal.student_name}</td>
                    <td>${appeal.subject_name}</td>
                    <td>${appeal.class_date}</td>
                    <td>${appeal.appeal_reason}</td>
                    <td class="status ${appeal.appeal_status}">${appeal.appeal_status}</td>
                    <td>
                        <button class="approve" data-id="${appeal.appeal_id}">승인</button>
                        <button class="reject" data-id="${appeal.appeal_id}">거부</button>
                    </td>
                `;
                appealsTableBody.appendChild(row);
            });

            // 승인/거부 버튼 이벤트 추가
            document.querySelectorAll('.approve').forEach(button => {
                button.addEventListener('click', () => updateAppealStatus(button.dataset.id, 'approved'));
            });

            document.querySelectorAll('.reject').forEach(button => {
                button.addEventListener('click', () => updateAppealStatus(button.dataset.id, 'rejected'));
            });
        } catch (error) {
            appealsTableBody.innerHTML = '<tr><td colspan="6">이의 신청 데이터가 없습니다.</td></tr>';
            console.error('Error loading appeals:', error);
        }
    }

    // 이의신청 상태 업데이트
    async function updateAppealStatus(appealId, newStatus) {
        try {
            const response = await fetch(`/api/attendance/appeals/${appealId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ appeal_status: newStatus }),
            });
    
            if (!response.ok) throw new Error('상태 업데이트에 실패했습니다.');
    
            alert(
                newStatus === 'approved'
                    ? '이의 신청이 승인되고 출석 상태가 업데이트되었습니다.'
                    : '이의 신청이 거부되어 삭제되었습니다.'
            );
            loadAppeals(subjectSelect.value); // 업데이트 후 새로고침
        } catch (error) {
            console.error('Error updating appeal status:', error);
        }
    }
    
    // 과목 선택 이벤트
    subjectSelect.addEventListener('change', () => {
        const subjectId = subjectSelect.value;
        loadAppeals(subjectId);
    });

    loadSubjects(); // 페이지 로드 시 과목 목록 불러오기
});
