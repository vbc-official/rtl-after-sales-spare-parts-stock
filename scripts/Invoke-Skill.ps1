<#
.SYNOPSIS
PowerShell runner for standalone skill repository rtl-after-sales-spare-parts-stock.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/rtl-after-sales-spare-parts-stock'
)

$ErrorActionPreference = 'Stop'
$SkillId = '222'
$SkillSlug = 'rtl-after-sales-spare-parts-stock'
$RepoUrl = 'https://github.com/vbc-official/rtl-after-sales-spare-parts-stock.git'

$RequiredInputs = @(
    @{ Field = 'Danh sách sản phẩm đang bảo hành'; Detail = 'Tổng số lượng máy/thiết bị đã bán ra thị trường còn trong thời hạn bảo hành (Installed Base) theo từng model.' },
    @{ Field = 'Cấu trúc linh kiện (Service BOM)'; Detail = 'Danh sách các linh kiện hay hỏng (Wear & Tear parts như pin, bo mạch, gioăng, màn hình) và tỷ lệ hỏng hóc lịch sử (Failure Rate).' },
    @{ Field = 'Lead Time nhập linh kiện'; Detail = 'Thời gian đặt mua linh kiện từ nhà máy/hãng (thường dài hơn hàng thương mại) và chi phí tồn kho.' },
    @{ Field = 'Chính sách bảo hành & Đổi mới'; Detail = 'Thời gian cam kết trả máy cho khách (Turnaround Time - TAT) và chính sách thu hồi xác linh kiện hỏng (Core Return).' }
)
$Checklist = @(
    'Danh mục Service BOM phân loại theo ma trận VED (Vital - Essential - Desirable) gắn với Model sản phẩm.',
    'Bảng tính mức tồn kho Min-Max linh kiện theo Installed Base và tỷ lệ hỏng hóc.',
    'Quy trình SOP Xuất linh kiện sửa chữa - Thu hồi xác cũ (Core Return) - Khiếu nại bảo hành hãng (RMA).',
    'Kế hoạch mua dự trữ lần cuối (Last Time Buy) và thanh lý linh kiện hết hạn bảo hành.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Quản trị tồn kho linh kiện thay thế và vật tư bảo hành hậu mãi'
            Category = 'Bán lẻ, POS, Kho vận & Chuỗi cung ứng'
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
