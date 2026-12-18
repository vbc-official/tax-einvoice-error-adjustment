<#
.SYNOPSIS
PowerShell runner for standalone skill repository tax-einvoice-error-adjustment.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/tax-einvoice-error-adjustment'
)

$ErrorActionPreference = 'Stop'
$SkillId = '032'
$SkillSlug = 'tax-einvoice-error-adjustment'
$RepoUrl = 'https://github.com/vbc-official/tax-einvoice-error-adjustment.git'

$RequiredInputs = @(
    @{ Field = 'Hóa đơn gốc bị sai'; Detail = 'Ký hiệu, số hóa đơn, ngày lập, mã CQT, trạng thái đã gửi người mua và đã kê khai thuế hay chưa.' },
    @{ Field = 'Nội dung sai sót cụ thể'; Detail = 'Sai tên/địa chỉ (không sai MST) hay sai MST, số tiền, thuế suất, tiền thuế, tên hàng hóa.' },
    @{ Field = 'Văn bản thỏa thuận hai bên'; Detail = 'Biên bản thỏa thuận ghi rõ nội dung sai sót giữa người bán và người mua (nếu người mua là DN/tổ chức).' },
    @{ Field = 'Tình trạng kê khai thuế'; Detail = 'Bên bán và bên mua đã kê khai hóa đơn gốc vào kỳ thuế nào.' }
)
$Checklist = @(
    'Biên bản thỏa thuận điều chỉnh/thay thế hóa đơn điện tử có đủ chữ ký hai bên.',
    'Hóa đơn điện tử điều chỉnh hoặc thay thế hợp lệ có dòng tham chiếu chuẩn.',
    'Thông báo Mẫu 04/SS-HĐĐT kèm thông điệp tiếp nhận thành công từ Cổng HĐĐT.',
    'Bút toán hạch toán điều chỉnh doanh thu/chi phí/thuế GTGT và tờ khai bổ sung (nếu có).'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Xử lý hóa đơn điện tử sai sót (Mẫu 04/SS-HĐĐT, điều chỉnh và thay thế)'
            Category = 'Thuế & Kế toán Doanh nghiệp 2026'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
